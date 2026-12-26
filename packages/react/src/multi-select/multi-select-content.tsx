'use client';

import { type ReactNode, useLayoutEffect, useRef } from 'react';
import { CheckboxGroupItem } from '../checkbox-group';
import { PopoverClose, PopoverContent, type PopoverContentProps } from '../popover';
import { TextInput } from '../text-input';
import type { UseMultiSelectReturn } from './use-multi-select';

export type MultiSelectPanelProps = Omit<
  PopoverContentProps,
  'popover' | 'children' | 'aria-label' | 'aria-labelledby'
> & {
  searchPlaceholder?: string;
  emptyText?: ReactNode;
  searchClassName?: string;
  checkboxClassName?: string;
  [key: `data-${string}`]: string | number | boolean | undefined;
};

export type MultiSelectContentProps = MultiSelectPanelProps & {
  multiSelect: UseMultiSelectReturn;
} & ({ 'aria-label': string } | { 'aria-labelledby': string });

export function MultiSelectContent({
  multiSelect,
  searchPlaceholder = '搜索选项',
  emptyText = '无匹配选项',
  searchClassName,
  checkboxClassName,
  ...panel
}: MultiSelectContentProps) {
  const { popover, group, filteredItems, query, setQuery } = multiSelect;
  const input = useRef<HTMLInputElement>(null);
  const trigger = popover.open ? popover.trigger : null;
  useLayoutEffect(() => {
    if (trigger) input.current?.focus({ preventScroll: true });
  }, [trigger]);

  return (
    <PopoverContent align="start" {...panel} popover={popover}>
      <TextInput
        ref={input}
        className={searchClassName}
        value={query}
        onValueChange={setQuery}
        aria-label={searchPlaceholder}
        placeholder={searchPlaceholder}
        autoComplete="off"
        disabled={group.disabled}
        onKeyDown={(event) => {
          if (
            event.nativeEvent.isComposing ||
            event.keyCode === 229 ||
            event.currentTarget.hasAttribute('data-composing')
          ) {
            if (event.key === 'Escape') event.stopPropagation();
            return;
          }
          // Searching inside a form must not trigger implicit submission.
          if (event.key === 'Enter') event.preventDefault();
        }}
      />
      <div data-options="">
        {filteredItems.map((item) => {
          const id = `${popover.contentAttributes.id}-option-${encodeURIComponent(item.value)}`;
          return (
            <label key={item.value} htmlFor={id}>
              <CheckboxGroupItem
                id={id}
                group={group}
                value={item.value}
                className={checkboxClassName}
              />
              {item.label}
            </label>
          );
        })}
        {!filteredItems.length && <div role="status">{emptyText}</div>}
      </div>
      <div data-actions="">
        <button
          type="button"
          disabled={group.allChecked === false || group.disabled}
          onClick={() => {
            // Clearing the last enabled choice disables this button.
            input.current?.focus({ preventScroll: true });
            group.clearAll();
          }}
        >
          清空选择
        </button>
        <PopoverClose popover={popover}>完成</PopoverClose>
      </div>
    </PopoverContent>
  );
}
