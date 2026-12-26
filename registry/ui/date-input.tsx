'use client';

import './animations.css';

import { type DateInputProps, DateInput as HeadlessDateInput } from '@kingne/ui-engine-react';
import { textInputClassName } from './text-input';

export function DateInput({ className = '', ...props }: DateInputProps) {
  return (
    <HeadlessDateInput
      data-ui-motion="colors"
      {...props}
      className={`${textInputClassName} tabular-nums [.dark_&]:scheme-dark ${className}`}
    />
  );
}
