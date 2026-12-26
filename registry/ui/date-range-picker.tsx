'use client';

import './animations.css';

import {
  type DateRangePickerContentProps,
  type DateRangePickerProps,
  type DateRangePickerTriggerProps,
  DateRangePickerContent as HeadlessContent,
  DateRangePicker as HeadlessDateRangePicker,
  DateRangePickerTrigger as HeadlessTrigger,
} from '@kingne/ui-engine-react';
import { calendarHeader } from './calendar';
import { clear, content, trigger } from './date-picker-styles';
import { rangeDay, rangeGrid } from './date-range-styles';

const rangeTrigger = `${trigger} max-w-full gap-3 after:shrink-0`;
const status =
  'mt-3 text-center text-xs text-muted-foreground tabular-nums data-blocked:text-red-600';
const shortcuts = `mt-3 flex flex-wrap justify-center gap-1.5 border-t border-border pt-3
  [&>button]:rounded-md [&>button]:bg-muted [&>button]:px-2 [&>button]:py-1.5 [&>button]:text-xs
  [&>button:enabled]:cursor-pointer [&>button:enabled:hover]:bg-primary/10 [&>button:enabled:hover]:text-primary
  [&>button:focus-visible]:outline-2 [&>button:focus-visible]:outline-primary [&>button:disabled]:opacity-40`;

export function DateRangePickerTrigger({ className = '', ...props }: DateRangePickerTriggerProps) {
  return (
    <HeadlessTrigger
      data-ui-motion="colors"
      {...props}
      className={`${rangeTrigger} ${className}`}
    />
  );
}

function panelStyles(props: Omit<DateRangePickerContentProps, 'picker' | 'ref'>) {
  return {
    className: `${content} ${props.className ?? ''}`,
    headerClassName: `${calendarHeader} ${props.headerClassName ?? ''}`,
    gridClassName: `${rangeGrid} ${props.gridClassName ?? ''}`,
    dayClassName: `${rangeDay} ${props.dayClassName ?? ''}`,
    clearClassName: `${clear} ${props.clearClassName ?? ''}`,
    statusClassName: `${status} ${props.statusClassName ?? ''}`,
    shortcutsClassName: `${shortcuts} ${props.shortcutsClassName ?? ''}`,
  };
}

export function DateRangePickerContent(props: DateRangePickerContentProps) {
  return <HeadlessContent data-ui-motion="panel-enter" {...props} {...panelStyles(props)} />;
}

export function DateRangePicker({ triggerClassName = '', ...props }: DateRangePickerProps) {
  return (
    <HeadlessDateRangePicker
      data-ui-motion="panel-enter"
      {...props}
      {...panelStyles(props)}
      triggerClassName={`${rangeTrigger} ${triggerClassName}`}
    />
  );
}
