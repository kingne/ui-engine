'use client';

import { Field } from '@kingne/ui-engine-core';
import { useCallback, useState, useSyncExternalStore } from 'react';
import { useFieldSubscription } from '../use-field';

export type UseDateInputOptions = {
  min?: string;
  max?: string;
  step?: number | 'any';
  disabled?: boolean;
  readOnly?: boolean;
} & (
  | { value: string; defaultValue?: never; onValueChange: (next: string) => void }
  | { value?: never; defaultValue?: string; onValueChange?: (next: string) => void }
);

export function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8));
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return year > 0 && day > 0 && day <= (days[month - 1] ?? 0);
}

export function useDateInput(options: UseDateInputOptions = {}) {
  const {
    // An explicit lower bound keeps the step base stable when React updates the value attribute.
    min = '0001-01-01',
    max = '9999-12-31',
    step = 1,
    disabled = false,
    readOnly = false,
    value: controlled,
    defaultValue = '',
    onValueChange,
  } = options;
  if (!isDate(min) || !isDate(max) || min > max) {
    throw new RangeError('DateInput requires valid YYYY-MM-DD bounds with min <= max');
  }
  if (step !== 'any' && (!Number.isSafeInteger(step) || step < 1)) {
    throw new RangeError('DateInput step must be a positive integer or "any"');
  }

  const [local] = useState(() =>
    controlled === undefined ? { field: new Field(defaultValue), initial: defaultValue } : null,
  );
  const subscribe = useFieldSubscription(local?.field ?? null);

  function read() {
    if (local && controlled === undefined) return local.field.get();
    if (!local && controlled !== undefined) return controlled;
    throw new Error(
      'useDateInput cannot switch between controlled and uncontrolled modes while mounted',
    );
  }

  const value = useSyncExternalStore(subscribe, read, read);
  if (value !== '' && !isDate(value)) {
    throw new RangeError('DateInput value must be a valid YYYY-MM-DD date or an empty string');
  }

  function setValue(next: string) {
    if (disabled || readOnly || next === read()) return;
    // Leave range and step violations visible for native form validation.
    if (next !== '' && !isDate(next)) return;
    local?.field.set(next);
    onValueChange?.(next);
  }

  const reset = useCallback(() => {
    if (local) local.field.set(local.initial);
  }, [local]);

  return {
    value,
    disabled,
    readOnly,
    setValue,
    clear: () => setValue(''),
    reset,
    resetValue: local ? local.initial : value,
    attributes: {
      type: 'date',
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
}

export type UseDateInputReturn = ReturnType<typeof useDateInput>;
