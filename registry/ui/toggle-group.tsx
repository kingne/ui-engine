'use client';

import './animations.css';

import {
  ToggleGroup as HeadlessGroup,
  ToggleGroupItem as HeadlessItem,
  type ToggleGroupItemProps,
  type ToggleGroupProps,
} from '@kingne/ui-engine-react';

const item =
  'inline-flex min-h-8 min-w-8 items-center justify-center rounded-md px-2.5 text-sm font-medium text-muted-foreground enabled:cursor-pointer enabled:hover:bg-background aria-pressed:bg-background aria-pressed:text-primary aria-pressed:shadow-sm disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-primary';

export function ToggleGroupItem({ className = '', ...props }: ToggleGroupItemProps) {
  return <HeadlessItem data-ui-motion="colors" {...props} className={`${item} ${className}`} />;
}

export function ToggleGroup({ className = '', itemClassName = '', ...props }: ToggleGroupProps) {
  return (
    <HeadlessGroup
      {...props}
      className={`inline-flex max-w-full gap-1 rounded-lg bg-muted p-1 data-[orientation=vertical]:flex-col data-[orientation=horizontal]:flex-wrap ${className}`}
      itemClassName={`${item} ${itemClassName}`}
    />
  );
}
