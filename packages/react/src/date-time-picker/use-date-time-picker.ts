'use client';

import { Field } from '@kingne/ui-engine-core';
import { useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { type UseDatePickerOptions, useDatePicker } from '../date-picker';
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
import { useField, useFieldState, useFieldSubscription } from '../use-field';
import { dateTimeLimits, isDateTime } from './date-time';

export type UseDateTimePickerOptions = UseDatePickerOptions & {
  minTime?: string;
  maxTime?: string;
  showSeconds?: boolean;
  isTimeDisabled?: (time: string, day: string) => boolean;
};

type Draft = {
  base: string;
  day: string;
  time: string;
  view: 'date' | 'time';
  readOnly: boolean;
};

export function useDateTimePicker(options: UseDateTimePickerOptions = {}) {
  const {
    value: controlled,
    defaultValue = '',
    onValueChange,
    disabled = false,
    readOnly = false,
    ...calendarOptions
  } = options;
  const [local] = useState(() =>
    controlled === undefined ? { initial: defaultValue, field: new Field(defaultValue) } : null,
  );
  const subscribe = useFieldSubscription(local?.field ?? null);
  function read() {
    if (local && controlled === undefined) return local.field.get();
    if (!local && controlled !== undefined) return controlled;
    throw new Error(
      'useDateTimePicker cannot switch between controlled and uncontrolled modes while mounted',
    );
  }
  const value = useSyncExternalStore(subscribe, read, read);
  if (value !== '' && !isDateTime(value)) {
    throw new RangeError(
      'DateTimePicker requires YYYY-MM-DDTHH:mm, YYYY-MM-DDTHH:mm:ss or an empty string',
    );
  }
  const limits = dateTimeLimits(options, value, local?.initial ?? '');
  const columns = useTimeColumns(limits.showSeconds);
  const pending = useFieldState<Draft | null>(null);
  const edit = useField(pending);

  function resolveDraft(base: string, latest: Draft | null): Draft {
    if (latest && latest.base === base && !disabled && latest.readOnly === readOnly) return latest;
    return { base, day: base.slice(0, 10), time: base.slice(11), view: 'date', readOnly };
  }
  const current = resolveDraft(value, edit);
  const { day, view } = current;
  // The calendar owns its cursor. A day click changes only this picker's draft.
  const { calendar, popover, open } = useDatePicker({
    ...calendarOptions,
    disabled,
    readOnly,
    min: limits.firstDay,
    max: limits.lastDay,
    // DateTimePicker's step applies to the clock in seconds. Calendar steps in days.
    step: 1,
    value: day,
    onValueChange: selectDate,
  });
  const canShowTime = !!day && !disabled && (readOnly || calendar.canSelect(day));
  const rules = limits.forDay(day);
  let seconds: number | null = null;
  if ((open || edit) && canShowTime) {
    seconds = readOnly ? toSeconds(current.time) : initialTime(current.time, rules);
  }
  const time = seconds === null ? '' : formatTime(seconds, limits.showSeconds);
  const draft = time ? `${day}T${time}` : '';

  // A controlled close can be declined. Keep the edit until the panel actually closes.
  useLayoutEffect(() => {
    if (!open) pending.set(null);
  }, [open, pending]);

  useLayoutEffect(() => {
    if (edit && (edit !== current || !canShowTime)) pending.set(null);
  }, [edit, current, canShowTime, pending]);

  function selectDate(next: string) {
    if (!calendar.canSelect(next)) return false;
    const latest = resolveDraft(read(), pending.get());
    const selected = initialTime(latest.time, limits.forDay(next));
    const time = selected === null ? '' : formatTime(selected, limits.showSeconds);
    calendar.returnToSelection();
    pending.set({ ...latest, day: next, time, view: 'time' });
    return true;
  }

  function showDate() {
    const latest = resolveDraft(read(), pending.get());
    if (latest.view === 'time') pending.set({ ...latest, view: 'date' });
  }

  function showTime() {
    const latest = resolveDraft(read(), pending.get());
    if (disabled || !latest.day || (!readOnly && !calendar.canSelect(latest.day))) return;
    calendar.returnToSelection();
    pending.set({ ...latest, view: 'time' });
  }

  function change(unit: TimeUnit, target: TimeTarget) {
    const latest = resolveDraft(read(), pending.get());
    if (!calendar.canSelect(latest.day)) return;
    const dayRules = limits.forDay(latest.day);
    const before = initialTime(latest.time, dayRules);
    const next = nextTime(unit, before, target, dayRules);
    if (next == null || next === before) return;
    pending.set({ ...latest, time: formatTime(next, limits.showSeconds), view: 'time' });
  }

  function commit(next: string) {
    pending.set(null);
    if (next !== read()) {
      local?.field.set(next);
      onValueChange?.(next);
    }
    popover.close();
  }

  function confirm() {
    const latest = resolveDraft(read(), pending.get());
    if (!calendar.canSelect(latest.day)) return;
    const selected = initialTime(latest.time, limits.forDay(latest.day));
    if (selected === null) return;
    commit(`${latest.day}T${formatTime(selected, limits.showSeconds)}`);
  }

  function clear() {
    if (!disabled && !readOnly) commit('');
  }

  function reset() {
    pending.set(null);
    if (local) local.field.set(local.initial);
    calendar.returnToSelection();
    popover.close();
  }

  return {
    value,
    disabled,
    readOnly,
    open,
    popover,
    calendar: { ...calendar, select: selectDate, clear, reset },
    draft,
    day,
    time,
    view,
    canShowTime,
    showSeconds: limits.showSeconds,
    ...columns,
    getOptions: (unit: TimeUnit) => timeOptions(unit, seconds, rules),
    selectDate,
    showDate,
    showTime,
    select: (unit: TimeUnit, value: number) => change(unit, { value }),
    move: (unit: TimeUnit, key: string) => change(unit, { key }),
    confirm,
    clear,
    reset,
  };
}

export type UseDateTimePickerReturn = ReturnType<typeof useDateTimePicker>;
