'use client';

import './animations.css';

import { type ColorPickerProps, ColorPicker as HeadlessColorPicker } from '@kingne/ui-engine-react';

export function ColorPicker({ className = '', ...props }: ColorPickerProps) {
  return (
    <HeadlessColorPicker
      data-ui-motion="colors"
      {...props}
      className={`h-10 w-14 rounded-lg border border-border bg-background p-1 enabled:cursor-pointer enabled:hover:border-primary disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded [&::-webkit-color-swatch]:border-none [&::-moz-color-swatch]:rounded [&::-moz-color-swatch]:border-none ${className}`}
    />
  );
}
