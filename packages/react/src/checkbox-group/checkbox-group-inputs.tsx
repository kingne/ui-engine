'use client';

import { Checkbox, type CheckboxProps } from '../checkbox';
import type { UseCheckboxGroupReturn } from './use-checkbox-group';

export type CheckboxGroupAllProps = Omit<
  CheckboxProps,
  'name' | 'form' | 'value' | 'disabled' | 'checked' | 'defaultChecked' | 'onCheckedChange'
> & { group: UseCheckboxGroupReturn };

export type CheckboxGroupItemProps = CheckboxGroupAllProps & { value: string };

export function CheckboxGroupItem({ group, value, ...input }: CheckboxGroupItemProps) {
  return (
    <Checkbox
      {...input}
      name={group.name}
      form={group.form}
      value={value}
      checked={group.isChecked(value)}
      disabled={group.isDisabled(value)}
      onCheckedChange={(next) => group.setChecked(value, next === true)}
    />
  );
}

export function CheckboxGroupAll({ group, ...input }: CheckboxGroupAllProps) {
  return (
    <Checkbox
      {...input}
      form={group.form}
      checked={group.allChecked}
      disabled={group.allDisabled}
      onCheckedChange={(next) => {
        if (next === true) group.selectAll();
        else group.clearAll();
      }}
    />
  );
}
