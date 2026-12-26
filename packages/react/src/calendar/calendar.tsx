'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useRef } from 'react';
import { type UseCalendarOptions, type UseCalendarReturn, useCalendar } from './use-calendar';

type Part = { calendar: UseCalendarReturn };
export type CalendarHeaderProps = Part & Omit<ComponentPropsWithRef<'div'>, 'children'>;

export function CalendarHeader({ calendar, ...props }: CalendarHeaderProps) {
  return (
    <div {...props}>
      <button
        type="button"
        aria-label="上个月"
        disabled={calendar.disabled || !calendar.hasPrevious}
        onClick={() => calendar.changeMonth(-1)}
      >
        ‹
      </button>
      <span aria-live="polite" aria-atomic="true">
        {calendar.monthLabel}
      </span>
      <button
        type="button"
        aria-label="下个月"
        disabled={calendar.disabled || !calendar.hasNext}
        onClick={() => calendar.changeMonth(1)}
      >
        ›
      </button>
    </div>
  );
}

export type CalendarDayProps = Part & { day: string } & Omit<
    ComponentPropsWithRef<'button'>,
    keyof ReturnType<UseCalendarReturn['getDayAttributes']>
  >;

export function CalendarDay({
  calendar,
  day,
  ref,
  children,
  onClick,
  onKeyDown,
  ...button
}: CalendarDayProps) {
  const element = useRef<HTMLButtonElement>(null);
  const activeRef = day === calendar.activeDate ? calendar.dayRef : null;
  useImperativeHandle<HTMLButtonElement | null, HTMLButtonElement | null>(
    ref,
    () => element.current,
    [],
  );
  useImperativeHandle<HTMLButtonElement | null, HTMLButtonElement | null>(
    activeRef,
    () => element.current,
    [],
  );
  return (
    <button
      {...button}
      {...calendar.getDayAttributes(day)}
      ref={element}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) calendar.select(day);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        const rtl = event.currentTarget.closest('[dir]')?.getAttribute('dir') === 'rtl';
        if (calendar.move(day, event.key, event.shiftKey, rtl)) event.preventDefault();
      }}
    >
      {children ?? Number(day.slice(-2))}
    </button>
  );
}

export type CalendarGridProps = Part &
  Omit<ComponentPropsWithRef<'table'>, 'role' | 'children'> & {
    dayClassName?: string | undefined;
    'data-ui-motion'?: string | undefined;
  };

export function CalendarGrid({
  calendar,
  dayClassName,
  'data-ui-motion': motion,
  ...table
}: CalendarGridProps) {
  return (
    // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: CalendarDay implements roving focus and keyboard navigation for this date grid.
    <table aria-label={calendar.monthLabel} {...table} role="grid">
      <thead>
        <tr>
          {calendar.weekdays.map((day) => (
            <th key={day} scope="col" abbr={`星期${day}`}>
              {day}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {calendar.weeks.map((week) => (
          <tr key={week.join('')}>
            {week.map((day, column) =>
              day ? (
                // biome-ignore lint/a11y/useAriaPropsSupportedByRole: A td inside a grid has the implicit gridcell role.
                <td key={day} aria-selected={calendar.isSelected(day)}>
                  <CalendarDay
                    calendar={calendar}
                    day={day}
                    className={dayClassName}
                    data-ui-motion={motion}
                  />
                </td>
              ) : (
                <td key={calendar.weekdays[column]} />
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export type CalendarStyles = {
  headerClassName?: string | undefined;
  gridClassName?: string | undefined;
  dayClassName?: string | undefined;
  'data-ui-motion'?: string | undefined;
};
export type CalendarProps = UseCalendarOptions &
  CalendarStyles &
  Omit<ComponentPropsWithRef<'div'>, 'defaultValue' | 'children'>;

export function Calendar(props: CalendarProps) {
  const calendar = useCalendar(props);
  const {
    value,
    defaultValue,
    onValueChange,
    defaultMonth,
    min,
    max,
    step,
    disabled,
    readOnly,
    today,
    isDateDisabled,
    weekStartsOn,
    headerClassName,
    gridClassName,
    dayClassName,
    'data-ui-motion': motion,
    ...root
  } = props;
  return (
    <div {...root}>
      <CalendarHeader calendar={calendar} className={headerClassName} />
      <CalendarGrid
        calendar={calendar}
        className={gridClassName}
        dayClassName={dayClassName}
        data-ui-motion={motion}
      />
    </div>
  );
}
