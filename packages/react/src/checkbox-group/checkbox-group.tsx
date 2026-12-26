'use client';

import { type ReactNode, useId } from 'react';
import { CheckboxGroupAll, CheckboxGroupItem } from './checkbox-group-inputs';
import { CheckboxGroupRoot, type CheckboxGroupRootProps } from './checkbox-group-root';
import {
  type CheckboxGroupOption,
  type UseCheckboxGroupOptions,
  useCheckboxGroup,
} from './use-checkbox-group';

export type CheckboxGroupProps = UseCheckboxGroupOptions<
  CheckboxGroupOption & { label: ReactNode }
> &
  Omit<CheckboxGroupRootProps, 'group' | 'children'> & {
    selectAllLabel?: ReactNode;
    labelClassName?: string;
    inputProps?: { className?: string; 'data-ui-motion'?: string };
  };

export function CheckboxGroup(props: CheckboxGroupProps) {
  const group = useCheckboxGroup(props);
  const id = useId();
  const {
    items,
    value,
    defaultValue,
    onValueChange,
    name,
    disabled,
    form,
    selectAllLabel,
    labelClassName,
    inputProps,
    ...root
  } = props;
  return (
    <CheckboxGroupRoot {...root} group={group}>
      {selectAllLabel != null && (
        <label htmlFor={`${id}-all`} className={labelClassName}>
          <CheckboxGroupAll {...inputProps} group={group} id={`${id}-all`} />
          {selectAllLabel}
        </label>
      )}
      {items.map((item) => {
        const inputId = `${id}-item-${encodeURIComponent(item.value)}`;
        return (
          <label key={item.value} htmlFor={inputId} className={labelClassName}>
            <CheckboxGroupItem {...inputProps} group={group} value={item.value} id={inputId} />
            {item.label}
          </label>
        );
      })}
    </CheckboxGroupRoot>
  );
}
