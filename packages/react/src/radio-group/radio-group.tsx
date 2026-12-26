'use client';

import { type ReactNode, useId } from 'react';
import { RadioGroupItem } from './radio-group-item';
import { RadioGroupRoot, type RadioGroupRootProps } from './radio-group-root';
import { type RadioGroupOption, type UseRadioGroupOptions, useRadioGroup } from './use-radio-group';

export type RadioGroupProps = UseRadioGroupOptions<RadioGroupOption & { label: ReactNode }> &
  Omit<RadioGroupRootProps, 'group' | 'children'> & {
    labelClassName?: string;
    inputProps?: { className?: string; 'data-ui-motion'?: string };
  };

export function RadioGroup(props: RadioGroupProps) {
  const group = useRadioGroup(props);
  const id = useId();
  const {
    items,
    value,
    defaultValue,
    onValueChange,
    name,
    form,
    disabled,
    required,
    labelClassName,
    inputProps,
    ...root
  } = props;
  return (
    <RadioGroupRoot {...root} group={group}>
      {items.map((item) => {
        const inputId = `${id}-item-${encodeURIComponent(item.value)}`;
        return (
          <label key={item.value} htmlFor={inputId} className={labelClassName}>
            <RadioGroupItem {...inputProps} group={group} value={item.value} id={inputId} />
            {item.label}
          </label>
        );
      })}
    </RadioGroupRoot>
  );
}
