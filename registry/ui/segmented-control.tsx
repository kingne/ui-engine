'use client';

import './animations.css';

import { RadioGroup, type RadioGroupProps } from '@kingne/ui-engine-react';

export type SegmentedControlProps = RadioGroupProps & { 'data-ui-motion'?: string };

export function SegmentedControl({
  className = '',
  labelClassName = '',
  inputProps,
  ...props
}: SegmentedControlProps) {
  return (
    <RadioGroup
      data-ui-motion="segments"
      {...props}
      className={`inline-flex max-w-full min-w-0 flex-wrap gap-1 rounded-xl bg-muted p-1 text-sm [&>legend]:sr-only ${className}`}
      labelClassName={`relative flex min-h-8 flex-1 cursor-pointer items-center justify-center rounded-lg px-3 font-medium whitespace-nowrap text-muted-foreground
      has-checked:bg-background has-checked:text-foreground has-checked:shadow-sm has-disabled:cursor-not-allowed has-disabled:opacity-40
      has-enabled:hover:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-primary forced-colors:has-checked:outline ${labelClassName}`}
      inputProps={{ ...inputProps, className: `sr-only ${inputProps?.className ?? ''}` }}
    />
  );
}
