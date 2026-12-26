'use client';

import './animations.css';

import {
  TimePickerColumn as HeadlessColumn,
  TimePickerContent as HeadlessContent,
  TimePicker as HeadlessTimePicker,
  TimePickerTrigger as HeadlessTrigger,
  type TimePickerColumnProps,
  type TimePickerContentProps,
  type TimePickerProps,
  type TimePickerTriggerProps,
} from '@kingne/ui-engine-react';
import { trigger } from './date-picker-styles';
import { column, option, panel } from './time-picker-styles';

export function TimePickerTrigger({ className = '', ...props }: TimePickerTriggerProps) {
  return (
    <HeadlessTrigger data-ui-motion="colors" {...props} className={`${trigger} ${className}`} />
  );
}
export function TimePickerColumn({
  className = '',
  optionClassName = '',
  ...props
}: TimePickerColumnProps) {
  return (
    <HeadlessColumn
      {...props}
      className={`${column} ${className}`}
      optionClassName={`${option} ${optionClassName}`}
    />
  );
}
export function TimePickerContent({
  className = '',
  columnClassName = '',
  optionClassName = '',
  ...props
}: TimePickerContentProps) {
  return (
    <HeadlessContent
      data-ui-motion="panel-enter"
      {...props}
      className={`${panel} ${className}`}
      columnClassName={`${column} ${columnClassName}`}
      optionClassName={`${option} ${optionClassName}`}
    />
  );
}
export function TimePicker({
  className = '',
  triggerClassName = '',
  columnClassName = '',
  optionClassName = '',
  ...props
}: TimePickerProps) {
  return (
    <HeadlessTimePicker
      data-ui-motion="panel-enter"
      {...props}
      className={`${panel} ${className}`}
      triggerClassName={`${trigger} ${triggerClassName}`}
      columnClassName={`${column} ${columnClassName}`}
      optionClassName={`${option} ${optionClassName}`}
    />
  );
}
