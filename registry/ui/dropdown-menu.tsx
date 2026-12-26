'use client';

import './animations.css';

import {
  type DropdownMenuContentProps,
  type DropdownMenuItemProps,
  type DropdownMenuProps,
  type DropdownMenuTriggerProps,
  DropdownMenu as HeadlessDropdownMenu,
  DropdownMenuContent as HeadlessDropdownMenuContent,
  DropdownMenuItem as HeadlessDropdownMenuItem,
  DropdownMenuTrigger as HeadlessDropdownMenuTrigger,
} from '@kingne/ui-engine-react';

const trigger = `inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border
  bg-background px-3 text-sm font-medium text-foreground enabled:cursor-pointer enabled:hover:bg-muted
  aria-expanded:border-primary focus-visible:outline-2 focus-visible:outline-offset-2
  focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50`;
const content = `z-20 box-border max-h-[calc(100dvh-1rem)] w-52 max-w-[calc(100vw-1rem)]
  overflow-y-auto rounded-xl border border-border bg-background p-1.5 text-sm text-foreground
  shadow-lg focus-visible:outline-2 focus-visible:outline-primary`;
const item = `flex min-h-9 w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-start
  enabled:cursor-pointer enabled:hover:bg-muted focus:bg-muted focus:text-primary
  focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary
  disabled:cursor-not-allowed disabled:text-muted-foreground disabled:opacity-60`;

export function DropdownMenuTrigger({ className = '', ...props }: DropdownMenuTriggerProps) {
  return <HeadlessDropdownMenuTrigger {...props} className={`${trigger} ${className}`} />;
}

export function DropdownMenuContent({ className = '', ...props }: DropdownMenuContentProps) {
  return (
    <HeadlessDropdownMenuContent
      data-ui-motion="panel-enter"
      {...props}
      className={`${content} ${className}`}
    />
  );
}

export function DropdownMenuItem({ className = '', ...props }: DropdownMenuItemProps) {
  return <HeadlessDropdownMenuItem {...props} className={`${item} ${className}`} />;
}

export function DropdownMenu({
  className = '',
  triggerProps,
  itemClassName = '',
  ...props
}: DropdownMenuProps) {
  return (
    <HeadlessDropdownMenu
      data-ui-motion="panel-enter"
      {...props}
      className={`${content} ${className}`}
      triggerProps={{ ...triggerProps, className: `${trigger} ${triggerProps?.className ?? ''}` }}
      itemClassName={`${item} ${itemClassName}`}
    />
  );
}
