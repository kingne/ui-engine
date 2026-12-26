'use client';

import './animations.css';

import { type CheckboxProps, Checkbox as HeadlessCheckbox } from '@kingne/ui-engine-react';

export const checkboxClassName = `inline-grid size-5 shrink-0 appearance-none place-content-center rounded-md
        border border-muted-foreground bg-background text-primary-foreground
        checked:border-primary checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary
        before:content-[''] checked:before:mb-0.5 checked:before:h-3 checked:before:w-1.5
        checked:before:rotate-45 checked:before:border-r-2 checked:before:border-b-2
        data-indeterminate:before:h-0.5 data-indeterminate:before:w-2.5
        data-indeterminate:before:rounded-full data-indeterminate:before:bg-current
        enabled:cursor-pointer enabled:hover:border-primary focus-visible:outline-2
        focus-visible:outline-offset-3 focus-visible:outline-primary disabled:cursor-not-allowed
        disabled:opacity-45 forced-colors:appearance-auto forced-colors:before:hidden`;

export function Checkbox({ className = '', ...props }: CheckboxProps) {
  return (
    <HeadlessCheckbox
      data-ui-motion="colors"
      {...props}
      className={`${checkboxClassName} ${className}`}
    />
  );
}
