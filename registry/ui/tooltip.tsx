'use client';

import './animations.css';

import {
  Tooltip as HeadlessTooltip,
  TooltipContent as HeadlessTooltipContent,
  TooltipTrigger as HeadlessTooltipTrigger,
  type TooltipContentProps,
  type TooltipProps,
  type TooltipTriggerProps,
} from '@kingne/ui-engine-react';

const trigger = `inline-flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-lg border
  border-border bg-background px-3 text-sm font-medium text-foreground enabled:cursor-pointer
  enabled:hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2
  focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50`;
const content = `z-30 w-max max-w-[min(18rem,calc(100vw-1rem))] rounded-lg bg-foreground
  px-3 py-2 text-xs leading-5 text-background shadow-md`;

export function TooltipTrigger({ className = '', ...props }: TooltipTriggerProps) {
  return <HeadlessTooltipTrigger {...props} className={`${trigger} ${className}`} />;
}

export function TooltipContent({ className = '', ...props }: TooltipContentProps) {
  return (
    <HeadlessTooltipContent
      data-ui-motion="panel-enter"
      {...props}
      className={`${content} ${className}`}
    />
  );
}

export function Tooltip({ className = '', triggerProps, ...props }: TooltipProps) {
  return (
    <HeadlessTooltip
      data-ui-motion="panel-enter"
      {...props}
      triggerProps={{ ...triggerProps, className: `${trigger} ${triggerProps?.className ?? ''}` }}
      className={`${content} ${className}`}
    />
  );
}
