'use client';

import './animations.css';

import {
  type DatePickerContentProps,
  type DatePickerProps,
  type DatePickerTriggerProps,
  DatePickerContent as HeadlessContent,
  DatePicker as HeadlessDatePicker,
  DatePickerTrigger as HeadlessTrigger,
} from '@kingne/ui-engine-react';
import { calendarDay, calendarGrid, calendarHeader } from './calendar';
import { clear, content, trigger } from './date-picker-styles';

export function DatePickerTrigger({ className = '', ...props }: DatePickerTriggerProps) {
  return (
    <HeadlessTrigger data-ui-motion="colors" {...props} className={`${trigger} ${className}`} />
  );
}

export function DatePickerContent({
  className = '',
  headerClassName = '',
  gridClassName = '',
  dayClassName = '',
  clearClassName = '',
  ...props
}: DatePickerContentProps) {
  return (
    <HeadlessContent
      data-ui-motion="panel-enter"
      {...props}
      className={`${content} ${className}`}
      headerClassName={`${calendarHeader} ${headerClassName}`}
      gridClassName={`${calendarGrid} ${gridClassName}`}
      dayClassName={`${calendarDay} ${dayClassName}`}
      clearClassName={`${clear} ${clearClassName}`}
    />
  );
}

export function DatePicker({
  className = '',
  triggerClassName = '',
  headerClassName = '',
  gridClassName = '',
  dayClassName = '',
  clearClassName = '',
  ...props
}: DatePickerProps) {
  return (
    <HeadlessDatePicker
      data-ui-motion="panel-enter"
      {...props}
      className={`${content} ${className}`}
      triggerClassName={`${trigger} ${triggerClassName}`}
      headerClassName={`${calendarHeader} ${headerClassName}`}
      gridClassName={`${calendarGrid} ${gridClassName}`}
      dayClassName={`${calendarDay} ${dayClassName}`}
      clearClassName={`${clear} ${clearClassName}`}
    />
  );
}
