'use client';

import type { ReactNode } from 'react';
import { ComboboxContent, type ComboboxContentProps } from './combobox-content';
import { ComboboxInput, type ComboboxInputAttributes } from './combobox-input';
import { ComboboxOption } from './combobox-option';
import { type UseComboboxOptions, useCombobox } from './use-combobox';

export type ComboboxProps = UseComboboxOptions &
  ComboboxInputAttributes & {
    contentProps?: Omit<ComboboxContentProps, 'combobox' | 'children'>;
    optionClassName?: string;
    emptyText?: ReactNode;
  };

export function Combobox(props: ComboboxProps) {
  const combobox = useCombobox(props);
  const {
    items,
    value,
    defaultValue,
    onValueChange,
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    filter,
    id,
    contentProps,
    optionClassName,
    emptyText = '无匹配选项',
    ...input
  } = props;
  return (
    <>
      <ComboboxInput {...input} combobox={combobox} />
      <ComboboxContent {...contentProps} combobox={combobox}>
        {combobox.filteredItems.map((item) => (
          <ComboboxOption
            key={item.value}
            combobox={combobox}
            value={item.value}
            className={optionClassName}
          >
            {item.label}
          </ComboboxOption>
        ))}
        {!combobox.filteredItems.length && <div role="status">{emptyText}</div>}
      </ComboboxContent>
    </>
  );
}
