'use client';

import { type ComponentPropsWithRef, type ReactNode, type Ref, useState } from 'react';
import { ComboboxInput, type ComboboxItem, ComboboxOption, useCombobox } from './combobox';

export interface CommandItem extends ComboboxItem {
  keywords?: readonly string[];
  hint?: ReactNode;
}

export type UseCommandOptions = {
  items: readonly CommandItem[];
  onSelect: (value: string) => void;
};

export function useCommand({ items, onSelect }: UseCommandOptions) {
  // Commands are repeatable actions. The inline list stays open after execution.
  return useCombobox<CommandItem>({
    items,
    open: true,
    onOpenChange() {},
    value: null,
    onValueChange: onSelect,
    filter: (item, term) =>
      [item.label, ...(item.keywords ?? [])].some((word) =>
        word.toLowerCase().includes(term.toLowerCase()),
      ),
  });
}

export type CommandProps = UseCommandOptions &
  Omit<ComponentPropsWithRef<'div'>, 'onSelect' | 'children'> & {
    label: string;
    placeholder?: string;
    emptyText?: ReactNode;
    inputRef?: Ref<HTMLInputElement>;
  };

export function Command({
  items,
  onSelect,
  label,
  placeholder = '搜索命令…',
  emptyText = '没有匹配的命令',
  inputRef,
  ...root
}: CommandProps) {
  const command = useCommand({ items, onSelect });
  // An inline list must not scroll the page to its first option on mount.
  const [focused, setFocused] = useState(false);
  const list = focused ? command : { ...command, trigger: null };
  return (
    <div {...root}>
      <ComboboxInput
        combobox={command}
        aria-label={label}
        placeholder={placeholder}
        ref={inputRef}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={(event) => {
          if (
            event.defaultPrevented ||
            event.nativeEvent.isComposing ||
            event.keyCode === 229 ||
            event.currentTarget.hasAttribute('data-composing')
          )
            return;
          if (event.key === 'Escape' && command.query) {
            event.preventDefault();
            command.reset();
          }
        }}
      />
      <div {...command.contentAttributes}>
        {command.filteredItems.map((item) => (
          <ComboboxOption key={item.value} combobox={list} value={item.value}>
            {item.label}
            {item.hint && <span>{item.hint}</span>}
          </ComboboxOption>
        ))}
      </div>
      {!command.filteredItems.length && <div role="status">{emptyText}</div>}
    </div>
  );
}
