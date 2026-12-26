'use client';

import './animations.css';

import { Toggle as HeadlessToggle, type ToggleProps } from '@kingne/ui-engine-react';

export function Toggle({ className = '', ...props }: ToggleProps) {
  return (
    <HeadlessToggle
      data-ui-motion="colors"
      {...props}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border
        bg-background px-4 text-sm font-medium shadow-xs
        enabled:cursor-pointer enabled:hover:bg-muted enabled:active:brightness-95
        aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground
        aria-pressed:enabled:hover:bg-primary/90
        focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary
        disabled:cursor-not-allowed disabled:opacity-45 ${className}`}
    />
  );
}
