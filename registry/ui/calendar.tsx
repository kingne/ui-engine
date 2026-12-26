'use client';

import './animations.css';

import {
  type CalendarDayProps,
  type CalendarGridProps,
  type CalendarHeaderProps,
  type CalendarProps,
  Calendar as HeadlessCalendar,
  CalendarDay as HeadlessDay,
  CalendarGrid as HeadlessGrid,
  CalendarHeader as HeadlessHeader,
} from '@kingne/ui-engine-react';

export const calendarHeader = `flex items-center justify-between gap-3 text-sm font-semibold
  [&>button]:size-8 [&>button]:rounded-lg [&>button]:text-xl [&>button]:leading-none
  [&>button]:enabled:cursor-pointer [&>button]:enabled:hover:bg-muted [&>button]:disabled:opacity-30
  [&>button]:focus-visible:outline-2 [&>button]:focus-visible:outline-primary`;
export const calendarGrid = `mt-2 w-full table-fixed border-collapse text-center tabular-nums
  [&_th]:h-8 [&_th]:text-xs [&_th]:font-medium [&_th]:text-muted-foreground [&_td]:p-0.5`;
export const calendarDay = `relative grid aspect-square w-full place-content-center rounded-lg text-sm
  aria-disabled:cursor-not-allowed aria-disabled:opacity-35 aria-disabled:line-through
  aria-[disabled=false]:cursor-pointer aria-[disabled=false]:hover:bg-primary/10
  data-selected:bg-primary data-selected:text-primary-foreground data-selected:aria-[disabled=false]:hover:bg-primary
  aria-[current=date]:after:absolute aria-[current=date]:after:bottom-0.5 aria-[current=date]:after:left-1/2
  aria-[current=date]:after:size-1 aria-[current=date]:after:-translate-x-1/2 aria-[current=date]:after:rounded-full
  aria-[current=date]:after:bg-current focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary`;

export function CalendarHeader({ className = '', ...props }: CalendarHeaderProps) {
  return <HeadlessHeader {...props} className={`${calendarHeader} ${className}`} />;
}
export function CalendarDay({ className = '', ...props }: CalendarDayProps) {
  return (
    <HeadlessDay data-ui-motion="colors" {...props} className={`${calendarDay} ${className}`} />
  );
}
export function CalendarGrid({ className = '', dayClassName = '', ...props }: CalendarGridProps) {
  return (
    <HeadlessGrid
      data-ui-motion="colors"
      {...props}
      className={`${calendarGrid} ${className}`}
      dayClassName={`${calendarDay} ${dayClassName}`}
    />
  );
}
export function Calendar({
  className = '',
  headerClassName = '',
  gridClassName = '',
  dayClassName = '',
  ...props
}: CalendarProps) {
  return (
    <HeadlessCalendar
      data-ui-motion="colors"
      {...props}
      className={`w-76 max-w-full rounded-xl border border-border bg-background p-3 text-foreground ${className}`}
      headerClassName={`${calendarHeader} ${headerClassName}`}
      gridClassName={`${calendarGrid} ${gridClassName}`}
      dayClassName={`${calendarDay} ${dayClassName}`}
    />
  );
}
