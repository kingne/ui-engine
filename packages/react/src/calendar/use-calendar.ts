'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { isDate, type UseDateInputOptions, useDateInput } from '../date-input/use-date-input';
import { useField, useFieldState } from '../use-field';
import { dayMs, localToday, monthWeeks, shiftDays, shiftMonth, weekday } from './dates';

export type UseCalendarOptions = UseDateInputOptions & {
  defaultMonth?: string;
  today?: string;
  weekStartsOn?: 0 | 1;
  isDateDisabled?: (day: string) => boolean;
};

export function useCalendar(options: UseCalendarOptions = {}) {
  const { today, weekStartsOn = 1, isDateDisabled } = options;
  const date = useDateInput(options);
  const { min, max, step } = date.attributes;
  const [initialMonth] = useState(options.defaultMonth);
  if (initialMonth !== undefined && !isDate(`${initialMonth}-01`)) {
    throw new RangeError('Calendar defaultMonth must be YYYY-MM');
  }
  if (today !== undefined && !isDate(today)) {
    throw new RangeError('Calendar today must be YYYY-MM-DD');
  }

  const [localDay, setLocalDay] = useState('');
  // Resolve the browser's local day only after hydration, before painting the month.
  useLayoutEffect(() => {
    if (today === undefined) setLocalDay(localToday());
  }, [today]);
  const currentDay = today ?? localDay;
  const anchor = date.value || (initialMonth ? `${initialMonth}-01` : currentDay);
  const cursor = useFieldState<{ anchor: string; day: string } | null>(null);
  const view = useField(cursor);
  const returnToSelection = useCallback(() => cursor.set(null), [cursor]);
  // Discard a previous visit's cursor when the parent changes the selected date.
  useLayoutEffect(() => {
    if (view && view.anchor !== anchor) returnToSelection();
  }, [view, anchor, returnToSelection]);
  function clamp(day: string) {
    return day < min ? min : day > max ? max : day;
  }
  function active(view: { anchor: string; day: string } | null) {
    return view?.anchor === anchor ? clamp(view.day) : anchor && clamp(anchor);
  }
  const activeDate = active(view);
  const month = activeDate.slice(0, 7);
  const monthLabel = month ? `${month.slice(0, 4)} 年 ${Number(month.slice(5))} 月` : '选择日期';
  const weekdays = weekStartsOn === 1 ? '一二三四五六日' : '日一二三四五六';
  const weeks = monthWeeks(month, weekStartsOn);
  const dayRef = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef('');

  // A move across a month boundary needs the new button to be mounted first.
  useLayoutEffect(() => {
    const target = pendingFocus.current;
    pendingFocus.current = '';
    if (target && target === activeDate) dayRef.current?.focus();
  }, [activeDate]);

  function canSelect(day: string) {
    if (date.disabled || date.readOnly || !isDate(day) || day < min || day > max) return false;
    if (step !== 'any' && step > 1 && ((Date.parse(day) - Date.parse(min)) / dayMs) % step !== 0)
      return false;
    return !isDateDisabled?.(day);
  }

  function select(day: string) {
    if (!canSelect(day)) return false;
    if (day === anchor) returnToSelection();
    date.setValue(day);
    return true;
  }

  function changeMonth(amount: -1 | 1) {
    const day = active(cursor.get());
    if (date.disabled || !day) return;
    const next = clamp(shiftMonth(day, amount));
    if (next.slice(0, 7) !== day.slice(0, 7)) cursor.set({ anchor, day: next });
  }

  function move(day: string, key: string, shift = false, rtl = false) {
    if (date.disabled || !isDate(day)) return false;
    let next: string;
    switch (key) {
      case 'ArrowLeft':
        next = shiftDays(day, rtl ? 1 : -1);
        break;
      case 'ArrowRight':
        next = shiftDays(day, rtl ? -1 : 1);
        break;
      case 'ArrowUp':
        next = shiftDays(day, -7);
        break;
      case 'ArrowDown':
        next = shiftDays(day, 7);
        break;
      case 'Home':
        next = shiftDays(day, -weekday(day, weekStartsOn));
        break;
      case 'End':
        next = shiftDays(day, 6 - weekday(day, weekStartsOn));
        break;
      case 'PageUp':
        next = shiftMonth(day, shift ? -12 : -1);
        break;
      case 'PageDown':
        next = shiftMonth(day, shift ? 12 : 1);
        break;
      default:
        return false;
    }
    next = clamp(next);
    if (next === activeDate) dayRef.current?.focus();
    else {
      pendingFocus.current = next;
      cursor.set({ anchor, day: next });
    }
    return true;
  }

  function isSelected(day: string) {
    return day === date.value;
  }

  function getDayAttributes(day: string) {
    return {
      type: 'button',
      disabled: date.disabled || day < min || day > max,
      'aria-label': day,
      'aria-current': day === currentDay ? 'date' : undefined,
      'aria-disabled': !canSelect(day),
      'data-selected': isSelected(day) ? '' : undefined,
      tabIndex: day === activeDate ? 0 : -1,
    } as const;
  }

  return {
    value: date.value,
    disabled: date.disabled,
    readOnly: date.readOnly,
    month,
    monthLabel,
    weeks,
    weekdays: [...weekdays],
    activeDate,
    dayRef,
    hasPrevious: !!month && month > min.slice(0, 7),
    hasNext: !!month && month < max.slice(0, 7),
    getDayAttributes,
    isSelected,
    canSelect,
    select,
    move,
    changeMonth,
    focusDay: () => dayRef.current?.focus({ preventScroll: true }),
    returnToSelection,
    clear: date.clear,
    reset() {
      cursor.set(null);
      date.reset();
    },
  };
}

export type UseCalendarReturn = ReturnType<typeof useCalendar>;
