'use client';

import './animations.css';

import {
  type CollapsibleContentProps,
  type CollapsibleProps,
  type CollapsibleTriggerProps,
  Collapsible as HeadlessCollapsible,
  CollapsibleContent as HeadlessContent,
  CollapsibleTrigger as HeadlessTrigger,
} from '@kingne/ui-engine-react';

const trigger = `flex min-h-10 w-full items-center justify-between gap-4 rounded-lg px-3 text-left text-sm font-medium
  after:size-2 after:shrink-0 after:-translate-y-0.5 after:rotate-45 after:border-r-2 after:border-b-2 after:border-current
  aria-expanded:after:translate-y-0.5 aria-expanded:after:rotate-225
  enabled:cursor-pointer enabled:hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50`;
const content = 'px-3 py-2 text-sm leading-6 text-muted-foreground';
export function CollapsibleTrigger({ className = '', ...props }: CollapsibleTriggerProps) {
  return <HeadlessTrigger {...props} className={`${trigger} ${className}`} />;
}
export function CollapsibleContent({ className = '', ...props }: CollapsibleContentProps) {
  return (
    <HeadlessContent
      data-ui-motion="panel-enter"
      {...props}
      className={`${content} ${className}`}
    />
  );
}
export function Collapsible({
  className = '',
  triggerClassName = '',
  contentClassName = '',
  ...props
}: CollapsibleProps) {
  return (
    <HeadlessCollapsible
      data-ui-motion="panel-enter"
      {...props}
      className={`rounded-xl border border-border bg-background p-1 ${className}`}
      triggerClassName={`${trigger} ${triggerClassName}`}
      contentClassName={`${content} ${contentClassName}`}
    />
  );
}
