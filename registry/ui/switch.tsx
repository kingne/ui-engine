'use client';

import './animations.css';

import { Switch as HeadlessSwitch, type SwitchProps } from '@kingne/ui-engine-react';

export function Switch({ className = '', ...props }: SwitchProps) {
  return (
    <HeadlessSwitch
      data-ui-motion="switch"
      {...props}
      className={`inline-flex h-6 w-11 shrink-0 appearance-none items-center rounded-full
        bg-muted-foreground p-0.75 checked:bg-primary
        before:size-4.5 before:rounded-full before:bg-background before:shadow-sm
        before:content-[''] checked:before:translate-x-5
        rtl:checked:before:-translate-x-5 enabled:cursor-pointer enabled:hover:brightness-95
        focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary
        disabled:cursor-not-allowed disabled:opacity-45 forced-colors:appearance-auto
        forced-colors:before:hidden ${className}`}
    />
  );
}
