import type { ComponentPropsWithRef } from 'react';

export type AlertProps = Omit<ComponentPropsWithRef<'div'>, 'role'> & { role?: 'status' | 'alert' };

export function Alert({ role = 'status', ...props }: AlertProps) {
  return <div {...props} role={role} />;
}

type Name = { 'aria-label': string } | { 'aria-labelledby': string };
export type ProgressProps = Omit<ComponentPropsWithRef<'progress'>, 'max' | 'value' | 'role'> &
  Name & {
    value?: number;
    max?: number;
  };

export function Progress({ value, max = 100, ...props }: ProgressProps) {
  if (!Number.isFinite(max) || max <= 0)
    throw new RangeError('Progress max must be positive and finite');
  if (value !== undefined && (!Number.isFinite(value) || value < 0 || value > max)) {
    throw new RangeError('Progress value must be between 0 and max');
  }
  return (
    <progress
      {...props}
      max={max}
      value={value}
      data-indeterminate={value === undefined ? '' : undefined}
    />
  );
}

export type SpinnerProps = Omit<ComponentPropsWithRef<'span'>, 'role' | 'children'> & Name;

export function Spinner(props: SpinnerProps) {
  return <span {...props} role="status" />;
}
