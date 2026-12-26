'use client';

import './animations.css';

import { Slider as HeadlessSlider, type SliderProps } from '@kingne/ui-engine-react';

export function Slider({ className = '', ...props }: SliderProps) {
  return (
    <HeadlessSlider
      data-ui-motion="colors"
      {...props}
      className={`block h-8 w-full min-w-0 rounded-md accent-primary enabled:cursor-pointer
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
        disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    />
  );
}
