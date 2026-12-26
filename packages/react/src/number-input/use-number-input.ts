'use client';

import { Field } from '@kingne/ui-engine-core';
import { useCallback, useState, useSyncExternalStore } from 'react';
import { useFieldSubscription } from '../use-field';

export type UseNumberInputOptions = {
  min?: number;
  max?: number;
  step?: number | 'any';
  disabled?: boolean;
  readOnly?: boolean;
} & (
  | { value: number | null; defaultValue?: never; onValueChange: (next: number | null) => void }
  | { value?: never; defaultValue?: number | null; onValueChange?: (next: number | null) => void }
);

export function useNumberInput(options: UseNumberInputOptions = {}) {
  const {
    min = 0,
    max,
    step = 1,
    disabled = false,
    readOnly = false,
    value: controlled,
    defaultValue = null,
    onValueChange,
  } = options;
  if (!Number.isFinite(min) || (max !== undefined && (!Number.isFinite(max) || max < min))) {
    throw new RangeError('NumberInput requires finite bounds with min <= max');
  }
  if (step !== 'any' && (!Number.isFinite(step) || step <= 0)) {
    throw new RangeError('NumberInput step must be positive and finite or "any"');
  }

  const [local] = useState(() =>
    controlled === undefined
      ? { field: new Field<number | null>(defaultValue), initial: defaultValue }
      : null,
  );
  const subscribe = useFieldSubscription(local?.field ?? null);

  function read() {
    if (local && controlled === undefined) return local.field.get();
    if (!local && controlled !== undefined) return controlled;
    throw new Error(
      'useNumberInput cannot switch between controlled and uncontrolled modes while mounted',
    );
  }

  const value = useSyncExternalStore(subscribe, read, read);
  if (value !== null && !Number.isFinite(value)) {
    throw new RangeError('NumberInput value must be finite or null');
  }

  function setValue(next: number | null) {
    if (disabled || readOnly || next === read()) return;
    if (next !== null && !Number.isFinite(next)) return;
    // Keep partial numbers editable. The native input validates min, max and step.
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
    clear: () => setValue(null),
    reset,
    resetValue: local ? local.initial : value,
    attributes: {
      type: 'number',
      min,
      max,
      step,
      disabled,
      readOnly,
      value: value ?? '',
      'data-disabled': disabled ? '' : undefined,
      'data-readonly': readOnly ? '' : undefined,
    } as const,
  };
}

export type UseNumberInputReturn = ReturnType<typeof useNumberInput>;
