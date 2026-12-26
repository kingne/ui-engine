'use client';

import './animations.css';

import {
  type DateTimePickerContentProps,
  type DateTimePickerProps,
  type DateTimePickerTriggerProps,
  DateTimePickerContent as HeadlessContent,
  DateTimePicker as HeadlessPicker,
  DateTimePickerTrigger as HeadlessTrigger,
} from '@kingne/ui-engine-react';
import { calendarDay, calendarGrid, calendarHeader } from './calendar';
import { trigger } from './date-picker-styles';
import { column, option, panel } from './time-picker-styles';

const dateTimeTrigger = `${trigger} max-w-full after:shrink-0`;
const dateTimePanel = `${panel}
  [&>[data-date-time]]:mb-3 [&>[data-date-time]]:grid [&>[data-date-time]]:grid-cols-2 [&>[data-date-time]]:gap-1
  [&>[data-date-time]]:rounded-lg [&>[data-date-time]]:bg-muted [&>[data-date-time]]:p-1
  [&>[data-date-time]>button]:rounded-md [&>[data-date-time]>button]:py-1.5 [&>[data-date-time]>button]:font-semibold [&>[data-date-time]>button]:tabular-nums
  [&>[data-date-time]>button>span]:block [&>[data-date-time]>button>span]:text-xs [&>[data-date-time]>button>span]:font-normal
  [&>[data-date-time]>button:enabled]:cursor-pointer [&>[data-date-time]>button:disabled]:opacity-50
  [&>[data-date-time]>button[aria-pressed=true]]:bg-background [&>[data-date-time]>button[aria-pressed=true]]:text-primary [&>[data-date-time]>button[aria-pressed=true]]:shadow-sm
  [&>[data-date-time]>button:focus-visible]:outline-2 [&>[data-date-time]>button:focus-visible]:outline-primary
  [&>[role=status]]:pb-3 [&>[role=status]]:text-center [&>[role=status]]:text-xs [&>[role=status]]:text-muted-foreground`;

export function DateTimePickerTrigger({ className = '', ...props }: DateTimePickerTriggerProps) {
  return (
    <HeadlessTrigger
      data-ui-motion="colors"
      {...props}
      className={`${dateTimeTrigger} ${className}`}
    />
  );
}

export function DateTimePickerContent({
  className = '',
  headerClassName = '',
  gridClassName = '',
  dayClassName = '',
  columnClassName = '',
  optionClassName = '',
  ...props
}: DateTimePickerContentProps) {
  return (
    <HeadlessContent
      data-ui-motion="panel-enter"
      {...props}
      className={`${dateTimePanel} ${className}`}
      headerClassName={`${calendarHeader} ${headerClassName}`}
      gridClassName={`${calendarGrid} ${gridClassName}`}
      dayClassName={`${calendarDay} ${dayClassName}`}
      columnClassName={`${column} ${columnClassName}`}
      optionClassName={`${option} ${optionClassName}`}
    />
  );
}

export function DateTimePicker({
  className = '',
  triggerClassName = '',
  headerClassName = '',
  gridClassName = '',
  dayClassName = '',
  columnClassName = '',
  optionClassName = '',
  ...props
}: DateTimePickerProps) {
  return (
    <HeadlessPicker
      data-ui-motion="panel-enter"
      {...props}
      className={`${dateTimePanel} ${className}`}
      triggerClassName={`${dateTimeTrigger} ${triggerClassName}`}
      headerClassName={`${calendarHeader} ${headerClassName}`}
      gridClassName={`${calendarGrid} ${gridClassName}`}
      dayClassName={`${calendarDay} ${dayClassName}`}
      columnClassName={`${column} ${columnClassName}`}
      optionClassName={`${option} ${optionClassName}`}
    />
  );
}
