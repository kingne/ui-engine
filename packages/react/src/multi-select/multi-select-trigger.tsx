'use client';

import { useImperativeHandle, useRef } from 'react';
import { PopoverTrigger, type PopoverTriggerProps } from '../popover';
import { useSelectReset } from '../select/use-select-reset';
import type { UseMultiSelectReturn } from './use-multi-select';

export type MultiSelectTriggerProps = Omit<
  PopoverTriggerProps,
  'popover' | 'name' | 'form' | 'value' | 'defaultValue'
> & {
  multiSelect: UseMultiSelectReturn;
  placeholder?: string;
} & ({ 'aria-label': string } | { 'aria-labelledby': string });

export function MultiSelectTrigger({
  multiSelect,
  placeholder = '请选择',
  children,
  ref,
  ...button
}: MultiSelectTriggerProps) {
  const element = useRef<HTMLButtonElement>(null);
  useImperativeHandle<HTMLButtonElement | null, HTMLButtonElement | null>(
    ref,
    () => element.current,
    [],
  );
  useSelectReset(element, multiSelect.reset);
  const { popover, selected, group, name, form } = multiSelect;
  const summary = selected.length ? selected.map((item) => item.label).join('、') : placeholder;
  return (
    <>
      <PopoverTrigger
        aria-description={summary}
        {...button}
        popover={popover}
        ref={element}
        form={form}
        data-placeholder={selected.length ? undefined : ''}
      >
        {children ?? <span>{summary}</span>}
      </PopoverTrigger>
      {name &&
        selected.map((item) => (
          <input
            key={item.value}
            type="hidden"
            name={name}
            form={form}
            value={item.value}
            disabled={group.disabled || item.disabled}
          />
        ))}
    </>
  );
}
