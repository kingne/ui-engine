'use client';

import { useLayoutEffect } from 'react';
import type { UseCalendarOptions } from '../calendar';
import { isDate } from '../date-input/use-date-input';
import { useDatePicker } from '../date-picker';
import type { UsePopoverOptions } from '../popover';
import { useField, useFieldState } from '../use-field';
import { type RangeValueOptions, sameRange, useRangeValue } from '../use-range-value';
import { interiorDatesAvailable, rangeSelection } from './range';

export type DateRange = readonly [start: string, end: string];

export interface DateRangeShortcut {
  label: string;
  value: DateRange;
  disabled?: boolean;
}

export type UseDateRangePickerOptions = Omit<
  UseCalendarOptions,
  'value' | 'defaultValue' | 'onValueChange' | 'step'
> &
  UsePopoverOptions & {
    shortcuts?: readonly DateRangeShortcut[];
  } & RangeValueOptions;

function validRange(range: DateRange) {
  return range.length === 2 && isDate(range[0]) && isDate(range[1]) && range[0] <= range[1];
}

type Draft = { start: string; previous: DateRange | null; blocked: boolean };

export function useDateRangePicker(options: UseDateRangePickerOptions = {}) {
  const {
    value: controlled,
    defaultValue = null,
    onValueChange,
    shortcuts = [],
    ...settings
  } = options;
  const { value, read, local } = useRangeValue(controlled, defaultValue, 'useDateRangePicker');
  if (value !== null && !validRange(value)) {
    throw new RangeError('DateRangePicker requires two YYYY-MM-DD dates with start <= end');
  }

  const pending = useFieldState<Draft | null>(null);
  const draft = useField(pending);
  // Anchor navigation at the first click. The trigger and form still show the committed range.
  const { calendar, popover, open } = useDatePicker({
    ...settings,
    value: draft?.start ?? value?.[0] ?? '',
    onValueChange: select,
  });

  // Only an actual close discards an unfinished selection. A parent may decline a close request.
  useLayoutEffect(() => {
    if (!open) pending.set(null);
  }, [open, pending]);

  useLayoutEffect(() => {
    if (draft && (!sameRange(draft.previous, value) || !calendar.canSelect(draft.start))) {
      pending.set(null);
    }
  }, [calendar, draft, pending, value]);

  function canSelectRange(range: DateRange) {
    return (
      validRange(range) &&
      calendar.canSelect(range[0]) &&
      calendar.canSelect(range[1]) &&
      interiorDatesAvailable(range[0], range[1], settings.isDateDisabled)
    );
  }

  function commit(next: DateRange | null) {
    pending.set(null);
    if (!sameRange(read(), next)) {
      local?.field.set(next && [...next]);
      onValueChange?.(next);
    }
    popover.close();
  }

  function select(day: string): boolean {
    if (!calendar.canSelect(day)) return false;
    const first = pending.get();
    if (!first) {
      calendar.returnToSelection();
      pending.set({ start: day, previous: read(), blocked: false });
      return true;
    }
    const range: DateRange = day < first.start ? [day, first.start] : [first.start, day];
    if (!interiorDatesAvailable(range[0], range[1], settings.isDateDisabled)) {
      pending.set({ ...first, blocked: true });
      return false;
    }
    commit(range);
    return true;
  }

  function selectRange(range: DateRange) {
    if (!canSelectRange(range)) return false;
    commit([...range]);
    return true;
  }

  function clear() {
    if (!calendar.disabled && !calendar.readOnly) commit(null);
  }

  function reset() {
    pending.set(null);
    if (local) local.field.set(local.initial);
    calendar.returnToSelection();
    popover.close();
  }

  const start = draft?.start ?? value?.[0];
  const end = draft ? undefined : value?.[1];
  return {
    value,
    open,
    popover,
    calendar: { ...calendar, select, clear, reset, ...rangeSelection(calendar, start, end) },
    pendingStart: draft?.start ?? null,
    blocked: draft?.blocked ?? false,
    shortcuts,
    canSelectRange,
    select,
    selectRange,
    clear,
    reset,
  };
}

export type UseDateRangePickerReturn = ReturnType<typeof useDateRangePicker>;
