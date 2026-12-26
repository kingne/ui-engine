'use client';

import './animations.css';

import { NumberInput as HeadlessNumberInput, type NumberInputProps } from '@kingne/ui-engine-react';

export function NumberInput({ className = '', ...props }: NumberInputProps) {
  return (
    <HeadlessNumberInput
      data-ui-motion="colors"
      {...props}
      className={`h-10 min-w-0 rounded-lg border border-border bg-background px-3 text-sm tabular-nums
        placeholder:text-muted-foreground focus:border-primary focus:outline-2 focus:outline-offset-2 focus:outline-primary
        user-invalid:border-red-500 disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-muted ${className}`}
    />
  );
}
