'use client';

import { useLayoutEffect } from 'react';
import { type UsePopoverOptions, usePopover } from '../popover';
import { validateTimeLimits } from '../time-input/use-time-input';
import type { UseTimePickerOptions } from '../time-picker';
import {
  available,
  formatTime,
  initialTime,
  nextTime,
  type TimeTarget,
  type TimeUnit,
  timeOptions,
  timeRules,
  toSeconds,
} from '../time-picker/time-slots';
import { useTimeColumns } from '../time-picker/use-time-columns';
import { useField, useFieldState } from '../use-field';
import { type RangeValueOptions, sameRange, useRangeValue } from '../use-range-value';
import { rangeAvailable, type TimeRange, validRange } from './range';

export type UseTimeRangePickerOptions = Pick<
  UseTimePickerOptions,
  'min' | 'max' | 'step' | 'showSeconds' | 'isTimeDisabled' | 'readOnly'
> &
  UsePopoverOptions &
  RangeValueOptions;

type Endpoint = 'start' | 'end';
type Draft = {
  base: TimeRange | null;
  start: number;
  end: number;
  active: Endpoint;
  readOnly: boolean;
};

export function useTimeRangePicker(options: UseTimeRangePickerOptions = {}) {
  const {
    value: controlled,
    defaultValue = null,
    onValueChange,
    disabled = false,
    readOnly = false,
  } = options;
  const { value, read, local } = useRangeValue(controlled, defaultValue, 'useTimeRangePicker');
  if (value !== null && !validRange(value)) {
    throw new RangeError('TimeRangePicker requires two HH:mm or HH:mm:ss times');
  }
  validateTimeLimits(options.min, options.max, options.step);
  const initial = local?.initial ?? [];
  const rules = timeRules(options, [...(value ?? []), ...initial]);
  const { showSeconds } = rules;
  const popover = usePopover(options);
  const { open } = popover;
  const columns = useTimeColumns(showSeconds);
  const locked = disabled || readOnly;
  const pending = useFieldState<Draft | null>(null);
  const edit = useField(pending);

  function resolveDraft(base: TimeRange | null, latest: Draft | null): Draft | null {
    if (
      latest &&
      !disabled &&
      latest.readOnly === readOnly &&
      sameRange(latest.base, base) &&
      available(latest.start, rules) &&
      available(latest.end, rules)
    ) {
      return latest;
    }
    const start = initialTime(base?.[0] ?? '', rules);
    if (start === null) return null;
    const end = base ? (initialTime(base[1], rules) ?? start) : start;
    return { start, end, base, active: 'start', readOnly };
  }

  // Do not enumerate time slots for a closed picker, including during SSR.
  const current = open || edit ? resolveDraft(value, edit) : null;
  const active = current?.active ?? 'start';
  const draft: TimeRange | null = current && [
    formatTime(current.start, showSeconds),
    formatTime(current.end, showSeconds),
  ];
  const blocked = current !== null && !rangeAvailable(current.start, current.end, rules);

  // A parent can decline a close. Only discard on actual close or a stale edit.
  useLayoutEffect(() => {
    if (!open) pending.set(null);
  }, [open, pending]);

  useLayoutEffect(() => {
    if (edit && edit !== current) pending.set(null);
  }, [edit, current, pending]);

  function setActive(endpoint: Endpoint) {
    if (disabled) return;
    const latest = resolveDraft(read(), pending.get());
    if (latest && latest.active !== endpoint) pending.set({ ...latest, active: endpoint });
  }

  function change(unit: TimeUnit, target: TimeTarget) {
    if (locked) return;
    const latest = resolveDraft(read(), pending.get());
    if (!latest) return;
    const before = latest[latest.active];
    const next = nextTime(unit, before, target, rules);
    if (next == null || next === before) return;
    pending.set({ ...latest, [latest.active]: next });
  }

  function getOptions(unit: TimeUnit) {
    const state = open || edit ? current : resolveDraft(value, null);
    return timeOptions(unit, state ? state[state.active] : null, rules);
  }

  function canSelectRange(range: TimeRange) {
    if (locked || !validRange(range)) return false;
    const start = toSeconds(range[0]);
    const end = toSeconds(range[1]);
    if (options.showSeconds === false && (start % 60 || end % 60)) return false;
    // A programmatic selection may introduce seconds or drop them.
    const candidate = timeRules(options, [...range, ...initial]);
    return rangeAvailable(start, end, candidate);
  }

  function commit(next: TimeRange | null) {
    pending.set(null);
    if (!sameRange(read(), next)) {
      local?.field.set(next && [...next]);
      onValueChange?.(next);
    }
    popover.close();
  }

  function selectRange(range: TimeRange) {
    if (!canSelectRange(range)) return false;
    commit([...range]);
    return true;
  }

  function confirm() {
    if (locked) return;
    const latest = resolveDraft(read(), pending.get());
    if (!latest || !rangeAvailable(latest.start, latest.end, rules)) return;
    commit([formatTime(latest.start, showSeconds), formatTime(latest.end, showSeconds)]);
  }

  function clear() {
    if (!locked) commit(null);
  }

  function reset() {
    pending.set(null);
    if (local) local.field.set(local.initial);
    popover.close();
  }

  return {
    value,
    disabled,
    readOnly,
    open,
    popover,
    showSeconds,
    ...columns,
    draft,
    active,
    blocked,
    getOptions,
    setActive,
    select: (unit: TimeUnit, value: number) => change(unit, { value }),
    move: (unit: TimeUnit, key: string) => change(unit, { key }),
    canSelectRange,
    selectRange,
    confirm,
    clear,
    reset,
  };
}

export type UseTimeRangePickerReturn = ReturnType<typeof useTimeRangePicker>;
