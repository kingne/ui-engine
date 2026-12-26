'use client';

import { Field } from '@kingne/ui-engine-core';
import { useCallback, useState, useSyncExternalStore } from 'react';
import { useFieldSubscription } from '../use-field';

export type UseTimeInputOptions = {
  min?: string;
  max?: string;
  step?: number | 'any';
  disabled?: boolean;
  readOnly?: boolean;
} & (
  | { value: string; defaultValue?: never; onValueChange: (next: string) => void }
  | { value?: never; defaultValue?: string; onValueChange?: (next: string) => void }
);

// A wall-clock time has no date or time zone. The native input accepts up to milliseconds.
export function isTime(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d{1,3})?)?$/.test(value);
}

export function validateTimeLimits(min = '00:00', max?: string, step: number | 'any' = 60) {
  // min > max describes a range that crosses midnight.
  if (!isTime(min) || (max !== undefined && !isTime(max)))
    throw new RangeError('TimeInput requires valid time bounds');
  if (step !== 'any' && (!Number.isFinite(step) || step <= 0))
    throw new RangeError('TimeInput step must be positive seconds or "any"');
}

export function useTimeInput(options: UseTimeInputOptions = {}) {
  return useTimeInputState(options).time;
}

export function useTimeInputState(options: UseTimeInputOptions) {
  const {
    min = '00:00',
    max,
    step = 60,
    disabled = false,
    readOnly = false,
    value: controlled,
    defaultValue = '',
    onValueChange,
  } = options;
  validateTimeLimits(min, max, step);

  const [local] = useState(() =>
    controlled === undefined ? { field: new Field(defaultValue), initial: defaultValue } : null,
  );
  const subscribe = useFieldSubscription(local?.field ?? null);
  function read() {
    if (local && controlled === undefined) return local.field.get();
    if (!local && controlled !== undefined) return controlled;
    throw new Error(
      'useTimeInput cannot switch between controlled and uncontrolled modes while mounted',
    );
  }
  const value = useSyncExternalStore(subscribe, read, read);
  if (value !== '' && !isTime(value))
    throw new RangeError('TimeInput value must be a valid time or an empty string');

  function setValue(next: string) {
    if (disabled || readOnly || next === read()) return;
    // Range and step violations remain visible for native form validation.
    if (next !== '' && !isTime(next)) return;
    local?.field.set(next);
    onValueChange?.(next);
  }
  const reset = useCallback(() => {
    if (local) local.field.set(local.initial);
  }, [local]);

  const time = {
    value,
    disabled,
    readOnly,
    setValue,
    clear: () => setValue(''),
    reset,
    resetValue: local ? local.initial : value,
    attributes: {
      type: 'time',
      min,
      max,
      step,
      disabled,
      readOnly,
      value,
      'data-disabled': disabled ? '' : undefined,
      'data-readonly': readOnly ? '' : undefined,
    } as const,
  };
  return { time, read };
}
export type UseTimeInputReturn = ReturnType<typeof useTimeInput>;
