'use client';

import './animations.css';

import {
  TimeRangePickerContent as HeadlessContent,
  TimeRangePicker as HeadlessPicker,
  TimeRangePickerTrigger as HeadlessTrigger,
  type TimeRangePickerContentProps,
  type TimeRangePickerProps,
  type TimeRangePickerTriggerProps,
} from '@kingne/ui-engine-react';
import { trigger } from './date-picker-styles';
import { column, option, panel } from './time-picker-styles';

const rangeTrigger = `${trigger} max-w-full gap-3 after:shrink-0`;
const rangePanel = `${panel}
  [&>[data-time-ends]]:grid [&>[data-time-ends]]:grid-cols-2 [&>[data-time-ends]]:gap-2
  [&>[data-time-ends]>button]:rounded-lg [&>[data-time-ends]>button]:border [&>[data-time-ends]>button]:border-border
  [&>[data-time-ends]>button]:py-2 [&>[data-time-ends]>button]:text-base [&>[data-time-ends]>button]:font-semibold [&>[data-time-ends]>button]:tabular-nums
  [&>[data-time-ends]>button>span]:block [&>[data-time-ends]>button>span]:text-xs [&>[data-time-ends]>button>span]:font-normal
  [&>[data-time-ends]>button:enabled]:cursor-pointer [&>[data-time-ends]>button:enabled:hover]:border-primary
  [&>[data-time-ends]>button:focus-visible]:outline-2 [&>[data-time-ends]>button:focus-visible]:outline-primary
  [&>[data-time-ends]>button[aria-pressed=true]]:border-primary [&>[data-time-ends]>button[aria-pressed=true]]:bg-primary/10 [&>[data-time-ends]>button[aria-pressed=true]]:text-primary
  [&>[data-time-status]]:py-2 [&>[data-time-status]]:text-center [&>[data-time-status]]:text-xs [&>[data-time-status]]:text-muted-foreground
  [&>[data-time-status][data-blocked]]:text-red-600`;

export function TimeRangePickerTrigger({ className = '', ...props }: TimeRangePickerTriggerProps) {
  return (
    <HeadlessTrigger
      data-ui-motion="colors"
      {...props}
      className={`${rangeTrigger} ${className}`}
    />
  );
}

export function TimeRangePickerContent({
  className = '',
  columnClassName = '',
  optionClassName = '',
  ...props
}: TimeRangePickerContentProps) {
  return (
    <HeadlessContent
      data-ui-motion="panel-enter"
      {...props}
      className={`${rangePanel} ${className}`}
      columnClassName={`${column} ${columnClassName}`}
      optionClassName={`${option} ${optionClassName}`}
    />
  );
}

export function TimeRangePicker({
  className = '',
  triggerClassName = '',
  columnClassName = '',
  optionClassName = '',
  ...props
}: TimeRangePickerProps) {
  return (
    <HeadlessPicker
      data-ui-motion="panel-enter"
      {...props}
      className={`${rangePanel} ${className}`}
      triggerClassName={`${rangeTrigger} ${triggerClassName}`}
      columnClassName={`${column} ${columnClassName}`}
      optionClassName={`${option} ${optionClassName}`}
    />
  );
}
