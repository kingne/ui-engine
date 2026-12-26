'use client';

import './animations.css';

import { TimeInput as HeadlessTimeInput, type TimeInputProps } from '@kingne/ui-engine-react';
import { textInputClassName } from './text-input';

export function TimeInput({ className = '', ...props }: TimeInputProps) {
  return (
    <HeadlessTimeInput
      data-ui-motion="colors"
      {...props}
      className={`${textInputClassName} tabular-nums [.dark_&]:scheme-dark ${className}`}
    />
  );
}
