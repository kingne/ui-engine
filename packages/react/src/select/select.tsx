'use client';

import { SelectContent, type SelectContentProps } from './select-content';
import { SelectOption } from './select-option';
import { type SelectButtonProps, SelectTrigger } from './select-trigger';
import { type UseSelectOptions, useSelect } from './use-select';

export type SelectProps = UseSelectOptions &
  SelectButtonProps & {
    children?: never;
    contentProps?: Omit<SelectContentProps, 'select' | 'children'>;
    optionClassName?: string;
  };

export function Select(props: SelectProps) {
  const select = useSelect(props);
  const {
    items,
    value,
    defaultValue,
    onValueChange,
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    contentProps,
    optionClassName,
    ...trigger
  } = props;
  return (
    <>
      <SelectTrigger {...trigger} select={select} />
      <SelectContent {...contentProps} select={select}>
        {items.map((item) => (
          <SelectOption
            key={item.value}
            select={select}
            value={item.value}
            className={optionClassName}
          >
            {item.label}
          </SelectOption>
        ))}
      </SelectContent>
    </>
  );
}
