'use client';

import './animations.css';

import {
  Popover as HeadlessPopover,
  PopoverClose as HeadlessPopoverClose,
  PopoverContent as HeadlessPopoverContent,
  PopoverTrigger as HeadlessPopoverTrigger,
  type PopoverCloseProps,
  type PopoverContentProps,
  type PopoverProps,
  type PopoverTriggerProps,
} from '@kingne/ui-engine-react';

const trigger = `inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border
  bg-background px-4 text-sm font-medium text-foreground enabled:cursor-pointer enabled:hover:bg-muted
  aria-expanded:border-primary focus-visible:outline-2 focus-visible:outline-offset-2
  focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50`;
const content = `z-20 box-border max-h-[calc(100dvh-1rem)] w-72 max-w-[calc(100vw-1rem)]
  overflow-y-auto rounded-xl border border-border bg-background p-4 text-sm leading-6 text-foreground
  shadow-lg focus-visible:outline-2 focus-visible:outline-primary [&>h2]:mb-2 [&>h2]:font-semibold`;
const close = `inline-flex min-h-8 cursor-pointer items-center justify-center rounded-md px-2
  text-sm font-medium text-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary`;

export function PopoverTrigger({ className = '', ...props }: PopoverTriggerProps) {
  return <HeadlessPopoverTrigger {...props} className={`${trigger} ${className}`} />;
}

export function PopoverClose({ className = '', ...props }: PopoverCloseProps) {
  return <HeadlessPopoverClose {...props} className={`${close} ${className}`} />;
}

export function PopoverContent({ className = '', ...props }: PopoverContentProps) {
  return (
    <HeadlessPopoverContent
      data-ui-motion="panel-enter"
      {...props}
      className={`${content} ${className}`}
    />
  );
}

export function Popover({
  className = '',
  triggerClassName = '',
  closeClassName = '',
  ...props
}: PopoverProps) {
  return (
    <HeadlessPopover
      data-ui-motion="panel-enter"
      {...props}
      className={`${content} ${className}`}
      triggerClassName={`${trigger} ${triggerClassName}`}
      closeClassName={`${close} mt-2 ${closeClassName}`}
    />
  );
}
