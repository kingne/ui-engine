'use client';

import './animations.css';

import {
  type DateTimeRangePickerContentProps,
  type DateTimeRangePickerProps,
  type DateTimeRangePickerTriggerProps,
  DateTimeRangePickerContent as HeadlessContent,
  DateTimeRangePicker as HeadlessPicker,
  DateTimeRangePickerTrigger as HeadlessTrigger,
} from '@kingne/ui-engine-react';
import { calendarHeader } from './calendar';
import { trigger } from './date-picker-styles';
import { rangeDay, rangeGrid } from './date-range-styles';
import { column, option, panel } from './time-picker-styles';

const rangeTrigger = `${trigger} max-w-full gap-2 py-1.5 text-left after:shrink-0
  [&>[data-range-value]>span]:whitespace-nowrap`;

const rangePanel = `${panel}
  [&>[data-date-time-range]]:grid [&>[data-date-time-range]]:gap-1 [&>[data-date-time-range]]:rounded-lg [&>[data-date-time-range]]:bg-muted [&>[data-date-time-range]]:p-1
  [&>[data-date-time-range]>div]:grid [&>[data-date-time-range]>div]:grid-cols-[auto_1.25fr_1fr] [&>[data-date-time-range]>div]:items-center [&>[data-date-time-range]>div]:gap-1
  [&>[data-date-time-range]>div>span]:px-1.5 [&>[data-date-time-range]>div>span]:text-xs [&>[data-date-time-range]>div>span]:text-muted-foreground
  [&>[data-date-time-range]>div>button]:rounded-md [&>[data-date-time-range]>div>button]:py-1.5 [&>[data-date-time-range]>div>button]:font-medium [&>[data-date-time-range]>div>button]:tabular-nums
  [&>[data-date-time-range]>div>button:enabled]:cursor-pointer [&>[data-date-time-range]>div>button:disabled]:opacity-50
  [&>[data-date-time-range]>div>button:enabled:hover]:text-primary
  [&>[data-date-time-range]>div>button[aria-pressed=true]]:bg-background [&>[data-date-time-range]>div>button[aria-pressed=true]]:text-primary [&>[data-date-time-range]>div>button[aria-pressed=true]]:shadow-sm
  [&>[data-date-time-range]>div>button:focus-visible]:outline-2 [&>[data-date-time-range]>div>button:focus-visible]:outline-primary
  [&>[role=status]]:py-2 [&>[role=status]]:text-center [&>[role=status]]:text-xs [&>[role=status]]:text-muted-foreground [&>[data-blocked]]:text-red-600`;

export function DateTimeRangePickerTrigger({
  className = '',
  ...props
}: DateTimeRangePickerTriggerProps) {
  return (
    <HeadlessTrigger
      data-ui-motion="colors"
      {...props}
      className={`${rangeTrigger} ${className}`}
    />
  );
}

function panelStyles(props: Omit<DateTimeRangePickerContentProps, 'picker' | 'ref'>) {
  return {
    className: `${rangePanel} ${props.className ?? ''}`,
    headerClassName: `${calendarHeader} ${props.headerClassName ?? ''}`,
    gridClassName: `${rangeGrid} ${props.gridClassName ?? ''}`,
    dayClassName: `${rangeDay} ${props.dayClassName ?? ''}`,
    columnClassName: `${column} ${props.columnClassName ?? ''}`,
    optionClassName: `${option} ${props.optionClassName ?? ''}`,
  };
}

export function DateTimeRangePickerContent(props: DateTimeRangePickerContentProps) {
  return <HeadlessContent data-ui-motion="panel-enter" {...props} {...panelStyles(props)} />;
}

export function DateTimeRangePicker({ triggerClassName = '', ...props }: DateTimeRangePickerProps) {
  return (
    <HeadlessPicker
      data-ui-motion="panel-enter"
      {...props}
      {...panelStyles(props)}
      triggerClassName={`${rangeTrigger} ${triggerClassName}`}
    />
  );
}
