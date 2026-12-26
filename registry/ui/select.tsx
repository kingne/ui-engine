'use client';

import './animations.css';

import {
  Select as HeadlessSelect,
  SelectContent as HeadlessSelectContent,
  SelectOption as HeadlessSelectOption,
  SelectTrigger as HeadlessSelectTrigger,
  type SelectContentProps,
  type SelectOptionProps,
  type SelectProps,
  type SelectTriggerProps,
} from '@kingne/ui-engine-react';

export const selectTriggerClassName = `inline-flex min-h-10 w-56 max-w-full items-center gap-2 rounded-lg border border-border
  bg-background px-3 text-start text-sm font-medium text-foreground enabled:cursor-pointer
  enabled:hover:bg-muted aria-expanded:border-primary data-placeholder:text-muted-foreground
  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
  disabled:cursor-not-allowed disabled:opacity-50 after:ms-auto after:mb-1 after:me-1 after:size-2
  after:shrink-0 after:rotate-45 after:border-r-[1.5px] after:border-b-[1.5px] after:border-current`;
export const selectContentClassName = `z-20 box-border max-h-[min(16rem,calc(100dvh-1rem))] w-56 max-w-[calc(100vw-1rem)]
  overflow-y-auto rounded-xl border border-border bg-background p-1.5 text-sm text-foreground shadow-lg`;
export const selectOptionClassName = `flex min-h-9 w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-start
  enabled:cursor-pointer enabled:hover:bg-muted data-active:bg-muted data-active:outline-1
  data-active:-outline-offset-1 data-active:outline-primary aria-selected:font-medium
  aria-selected:text-primary aria-selected:after:ms-auto aria-selected:after:me-1
  aria-selected:after:h-3 aria-selected:after:w-1.5 aria-selected:after:rotate-45
  aria-selected:after:border-b-2 aria-selected:after:border-r-2
  disabled:cursor-not-allowed disabled:text-muted-foreground disabled:opacity-60`;

export function SelectTrigger({ className = '', ...props }: SelectTriggerProps) {
  return <HeadlessSelectTrigger {...props} className={`${selectTriggerClassName} ${className}`} />;
}

export function SelectContent({ className = '', ...props }: SelectContentProps) {
  return (
    <HeadlessSelectContent
      data-ui-motion="panel-enter"
      {...props}
      className={`${selectContentClassName} ${className}`}
    />
  );
}

export function SelectOption({ className = '', ...props }: SelectOptionProps) {
  return <HeadlessSelectOption {...props} className={`${selectOptionClassName} ${className}`} />;
}

export function Select({
  className = '',
  contentProps,
  optionClassName = '',
  ...props
}: SelectProps) {
  return (
    <HeadlessSelect
      {...props}
      className={`${selectTriggerClassName} ${className}`}
      contentProps={{
        'data-ui-motion': 'panel-enter',
        ...contentProps,
        className: `${selectContentClassName} ${contentProps?.className ?? ''}`,
      }}
      optionClassName={`${selectOptionClassName} ${optionClassName}`}
    />
  );
}
