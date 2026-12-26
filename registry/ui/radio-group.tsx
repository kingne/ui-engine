'use client';

import './animations.css';

import {
  RadioGroup as HeadlessRadioGroup,
  RadioGroupItem as HeadlessRadioGroupItem,
  RadioGroupRoot as HeadlessRadioGroupRoot,
  type RadioGroupItemProps,
  type RadioGroupProps,
  type RadioGroupRootProps,
} from '@kingne/ui-engine-react';

const root = 'grid min-w-0 gap-3 text-sm [&>legend]:mb-3 [&>legend]:font-medium';
const label =
  'flex cursor-pointer items-center gap-3 has-disabled:cursor-not-allowed has-disabled:text-muted-foreground';
const radio =
  "inline-grid size-5 shrink-0 appearance-none place-content-center rounded-full border border-muted-foreground bg-background checked:border-primary before:size-2.5 before:rounded-full before:content-[''] checked:before:bg-primary enabled:cursor-pointer enabled:hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-45 forced-colors:appearance-auto forced-colors:before:hidden";

export function RadioGroupRoot({ className = '', ...props }: RadioGroupRootProps) {
  return <HeadlessRadioGroupRoot {...props} className={`${root} ${className}`} />;
}

export function RadioGroupItem({ className = '', ...props }: RadioGroupItemProps) {
  return (
    <HeadlessRadioGroupItem
      data-ui-motion="colors"
      {...props}
      className={`${radio} ${className}`}
    />
  );
}

export function RadioGroup({
  className = '',
  labelClassName = '',
  inputProps,
  ...props
}: RadioGroupProps) {
  return (
    <HeadlessRadioGroup
      {...props}
      className={`${root} ${className}`}
      labelClassName={`${label} ${labelClassName}`}
      inputProps={{
        'data-ui-motion': 'colors',
        ...inputProps,
        className: `${radio} ${inputProps?.className ?? ''}`,
      }}
    />
  );
}
