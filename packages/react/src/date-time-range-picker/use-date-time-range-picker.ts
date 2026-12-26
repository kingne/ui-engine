'use client';

import { useLayoutEffect, useMemo } from 'react';
import { useDatePicker } from '../date-picker';
import { rangeSelection } from '../date-range-picker/range';
import type { UseDateTimePickerOptions } from '../date-time-picker';
import { dateTimeLimits } from '../date-time-picker/date-time';
import type { UsePopoverOptions } from '../popover';
import {
  formatTime,
  initialTime,
  nextTime,
  type TimeTarget,
  type TimeUnit,
  timeOptions,
  toSeconds,
} from '../time-picker/time-slots';
import { useTimeColumns } from '../time-picker/use-time-columns';
import { useField, useFieldState } from '../use-field';
import { type RangeValueOptions, sameRange, useRangeValue } from '../use-range-value';
import { type DateTimeRange, orderedPair, rangeIssue } from './range';

export type UseDateTimeRangePickerOptions = Omit<
  UseDateTimePickerOptions,
  'value' | 'defaultValue' | 'onValueChange' | 'open' | 'defaultOpen' | 'onOpenChange'
> &
  UsePopoverOptions &
  RangeValueOptions;

type Endpoint = 'start' | 'end';
type View = 'date' | 'time';
type Part = { day: string; time: string };
type Edit = {
  base: DateTimeRange | null;
  start: Part;
  end: Part;
  active: Endpoint;
  view: View;
  readOnly: boolean;
};

function parts(value = ''): Part {
  return { day: value.slice(0, 10), time: value.slice(11) };
}

function pair({ start, end }: Edit): DateTimeRange | null {
  if (!start.time || !end.time) return null;
  return [`${start.day}T${start.time}`, `${end.day}T${end.time}`];
}

export function useDateTimeRangePicker(options: UseDateTimeRangePickerOptions = {}) {
  const {
    value: controlled,
    defaultValue = null,
    onValueChange,
    disabled = false,
    readOnly = false,
    ...settings
  } = options;
  const { value, read, local } = useRangeValue(controlled, defaultValue, 'useDateTimeRangePicker');
  if (value !== null && !orderedPair(value)) {
    throw new RangeError('DateTimeRangePicker requires two local date-times with start <= end');
  }

  const limits = useMemo(
    () => dateTimeLimits(options, ...(value ?? []), ...(local?.initial ?? [])),
    [options, value, local],
  );
  const columns = useTimeColumns(limits.showSeconds);
  const locked = disabled || readOnly;
  const pending = useFieldState<Edit | null>(null);
  const edit = useField(pending);

  function resolveEdit(base: DateTimeRange | null, latest: Edit | null): Edit {
    if (latest && !disabled && latest.readOnly === readOnly && sameRange(latest.base, base))
      return latest;
    return {
      base,
      start: parts(base?.[0]),
      end: parts(base?.[1]),
      active: 'start',
      view: 'date',
      readOnly,
    };
  }

  const current = resolveEdit(value, edit);
  const { start, end, active, view } = current;
  const { day, time } = current[active];
  // When the second date is still empty, start from the first date's month and cursor.
  const { calendar, popover, open } = useDatePicker({
    ...settings,
    disabled,
    readOnly,
    min: limits.firstDay,
    max: limits.lastDay,
    step: 1,
    value: day || start.day || end.day,
    onValueChange: selectDate,
  });

  const draft = pair(current);
  const validate = open || edit !== null;
  const from = draft?.[0];
  const to = draft?.[1];
  const { isDateDisabled } = settings;
  // Moving the calendar cursor alone must not rescan every time step in a multi-day range.
  const conflict = useMemo(
    () => (validate && from && to ? rangeIssue([from, to], limits, isDateDisabled) : null),
    [validate, from, to, limits, isDateDisabled],
  );
  const empty = (start.day && !start.time) || (end.day && !end.time);
  const issue = validate && empty ? 'empty' : conflict;

  // A parent can decline a close. An actual close or a replaced value ends the edit.
  useLayoutEffect(() => {
    if (!open) pending.set(null);
  }, [open, pending]);
  useLayoutEffect(() => {
    if (edit && edit !== current) pending.set(null);
  }, [edit, current, pending]);

  function setActive(endpoint: Endpoint, nextView: View = 'date') {
    if (disabled) return;
    const latest = resolveEdit(read(), pending.get());
    if (nextView === 'time' && !latest[endpoint].day) return;
    calendar.returnToSelection();
    pending.set({ ...latest, active: endpoint, view: nextView });
  }

  function selectDate(next: string) {
    if (!calendar.canSelect(next)) return false;
    const latest = resolveEdit(read(), pending.get());
    const previous = latest[latest.active];
    const chosen = initialTime(previous.time, limits.forDay(next));
    const clock = chosen === null ? '' : formatTime(chosen, limits.showSeconds);
    calendar.returnToSelection();
    pending.set({ ...latest, [latest.active]: { day: next, time: clock }, view: 'time' });
    return true;
  }

  function change(unit: TimeUnit, target: TimeTarget) {
    const latest = resolveEdit(read(), pending.get());
    const part = latest[latest.active];
    if (!calendar.canSelect(part.day)) return;
    const rules = limits.forDay(part.day);
    const before = initialTime(part.time, rules);
    const next = nextTime(unit, before, target, rules);
    if (next == null || (part.time && next === toSeconds(part.time))) return;
    const clock = formatTime(next, limits.showSeconds);
    pending.set({ ...latest, [latest.active]: { day: part.day, time: clock }, view: 'time' });
  }

  function canSelectRange(range: DateTimeRange) {
    if (locked || !orderedPair(range)) return false;
    if (settings.showSeconds === false && range.some((value) => toSeconds(value.slice(11)) % 60))
      return false;
    const candidate = dateTimeLimits(settings, ...range, ...(local?.initial ?? []));
    return rangeIssue(range, candidate, settings.isDateDisabled) === null;
  }

  function commit(next: DateTimeRange | null) {
    pending.set(null);
    if (!sameRange(read(), next)) {
      local?.field.set(next && [...next]);
      onValueChange?.(next);
    }
    popover.close();
  }

  function selectRange(range: DateTimeRange) {
    if (!canSelectRange(range)) return false;
    commit([...range]);
    return true;
  }

  function confirm() {
    const range = pair(resolveEdit(read(), pending.get()));
    if (range) selectRange(range);
  }

  function clear() {
    if (!locked) commit(null);
  }

  function reset() {
    pending.set(null);
    if (local) local.field.set(local.initial);
    calendar.returnToSelection();
    popover.close();
  }

  const rules = limits.forDay(day);
  const seconds = time ? toSeconds(time) : day && view === 'time' ? initialTime('', rules) : null;
  return {
    value,
    open,
    disabled,
    readOnly,
    popover,
    calendar: {
      ...calendar,
      ...rangeSelection(calendar, start.day, end.day),
      select: selectDate,
      clear,
      reset,
    },
    active,
    view,
    start,
    end,
    draft,
    issue,
    blocked: issue !== null,
    showSeconds: limits.showSeconds,
    ...columns,
    getOptions: (unit: TimeUnit) => timeOptions(unit, seconds, rules),
    setActive,
    selectDate,
    select: (unit: TimeUnit, value: number) => change(unit, { value }),
    move: (unit: TimeUnit, key: string) => change(unit, { key }),
    canSelectRange,
    selectRange,
    confirm,
    clear,
    reset,
  };
}

export type UseDateTimeRangePickerReturn = ReturnType<typeof useDateTimeRangePicker>;
