'use client';

import { useLayoutEffect } from 'react';
import { type UsePopoverOptions, usePopover } from '../popover';
import { type UseTimeInputOptions, useTimeInputState } from '../time-input/use-time-input';
import { useField, useFieldState } from '../use-field';
import {
  available,
  formatTime,
  initialTime,
  nextTime,
  type TimeTarget,
  type TimeUnit,
  timeOptions,
  timeRules,
} from './time-slots';
import { useTimeColumns } from './use-time-columns';

export type UseTimePickerOptions = UseTimeInputOptions &
  UsePopoverOptions & {
    showSeconds?: boolean;
    isTimeDisabled?: (time: string) => boolean;
  };

type Draft = { base: string; seconds: number };

export function useTimePicker(options: UseTimePickerOptions = {}) {
  const { time, read } = useTimeInputState(options);
  const popover = usePopover(options);
  const { open } = popover;
  const { value, readOnly, disabled } = time;
  const rules = timeRules(options, [time.resetValue, value]);
  const { showSeconds } = rules;
  const pending = useFieldState<Draft | null>(null);
  const edit = useField(pending);
  const locked = disabled || readOnly;
  function resolveDraft(base: string, latest: Draft | null) {
    if (latest && latest.base === base && !locked && available(latest.seconds, rules)) {
      return latest.seconds;
    }
    return initialTime(base, rules);
  }
  // A closed, untouched picker only needs the committed string, including during SSR.
  const current = open || edit ? resolveDraft(value, edit) : null;
  const draft = current === null ? '' : formatTime(current, showSeconds);

  // Discard a cancelled edit only after the panel actually closes. Never mirror value into a Field.
  useLayoutEffect(() => {
    if (!open) pending.set(null);
  }, [open, pending]);

  useLayoutEffect(() => {
    if (edit && (locked || edit.base !== value || edit.seconds !== current)) pending.set(null);
  }, [edit, current, locked, pending, value]);

  function change(unit: TimeUnit, target: TimeTarget) {
    if (locked) return;
    const base = read();
    const before = resolveDraft(base, pending.get());
    const next = nextTime(unit, before, target, rules);
    if (next == null || next === before) return;
    pending.set({ base, seconds: next });
  }

  function confirm() {
    if (locked) return;
    const seconds = resolveDraft(read(), pending.get());
    if (seconds === null) return;
    pending.set(null);
    time.setValue(formatTime(seconds, showSeconds));
    popover.close();
  }

  function clear() {
    if (locked) return;
    pending.set(null);
    time.clear();
    popover.close();
  }

  function reset() {
    pending.set(null);
    time.reset();
    popover.close();
  }

  const columns = useTimeColumns(showSeconds);
  return {
    value,
    disabled,
    readOnly,
    showSeconds,
    ...columns,
    draft,
    open,
    popover,
    getOptions: (unit: TimeUnit) =>
      timeOptions(unit, open || edit ? current : resolveDraft(value, edit), rules),
    select: (unit: TimeUnit, value: number) => change(unit, { value }),
    move: (unit: TimeUnit, key: string) => change(unit, { key }),
    confirm,
    clear,
    reset,
  };
}

export type UseTimePickerReturn = ReturnType<typeof useTimePicker>;
