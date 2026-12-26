'use client';

import './animations.css';

import {
  type CheckboxGroupAllProps,
  type CheckboxGroupItemProps,
  type CheckboxGroupProps,
  type CheckboxGroupRootProps,
  CheckboxGroup as HeadlessCheckboxGroup,
  CheckboxGroupAll as HeadlessCheckboxGroupAll,
  CheckboxGroupItem as HeadlessCheckboxGroupItem,
  CheckboxGroupRoot as HeadlessCheckboxGroupRoot,
} from '@kingne/ui-engine-react';
import { checkboxClassName } from './checkbox';

const root = 'grid min-w-0 gap-3 text-sm [&>legend]:mb-3 [&>legend]:font-medium';
const label =
  'flex cursor-pointer items-center gap-3 has-disabled:cursor-not-allowed has-disabled:text-muted-foreground';

export function CheckboxGroupRoot({ className = '', ...props }: CheckboxGroupRootProps) {
  return <HeadlessCheckboxGroupRoot {...props} className={`${root} ${className}`} />;
}

export function CheckboxGroupItem({ className = '', ...props }: CheckboxGroupItemProps) {
  return (
    <HeadlessCheckboxGroupItem
      data-ui-motion="colors"
      {...props}
      className={`${checkboxClassName} ${className}`}
    />
  );
}

export function CheckboxGroupAll({ className = '', ...props }: CheckboxGroupAllProps) {
  return (
    <HeadlessCheckboxGroupAll
      data-ui-motion="colors"
      {...props}
      className={`${checkboxClassName} ${className}`}
    />
  );
}

export function CheckboxGroup({
  className = '',
  labelClassName = '',
  inputProps,
  ...props
}: CheckboxGroupProps) {
  return (
    <HeadlessCheckboxGroup
      {...props}
      className={`${root} ${className}`}
      labelClassName={`${label} ${labelClassName}`}
      inputProps={{
        'data-ui-motion': 'colors',
        ...inputProps,
        className: `${checkboxClassName} ${inputProps?.className ?? ''}`,
      }}
    />
  );
}
