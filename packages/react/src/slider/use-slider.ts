'use client';

import { Field } from '@kingne/ui-engine-core';
import { useCallback, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { useFieldSubscription } from '../use-field';

export type UseSliderOptions = {
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
} & (
  | { value: number; defaultValue?: never; onValueChange: (next: number) => void }
  | { value?: never; defaultValue?: number; onValueChange?: (next: number) => void }
);

function decimalPlaces(value: number) {
  const [base, exponent = '0'] = String(value).split('e');
  return Math.max(0, (base?.split('.')[1]?.length ?? 0) - Number(exponent));
}

export function useSlider(options: UseSliderOptions = {}) {
  const {
    min = 0,
    max = 100,
    step = 1,
    disabled = false,
    value: controlled,
    defaultValue,
    onValueChange,
  } = options;
  if (!Number.isFinite(min) || !Number.isFinite(max) || min > max) {
    throw new RangeError('Slider requires finite bounds with min <= max');
  }
  if (!Number.isFinite(step) || step <= 0) {
    throw new RangeError('Slider step must be finite and positive');
  }

  // Anchor the grid at min. Round decimal steps before comparing with the upper bound.
  const precision = Math.max(decimalPlaces(min), decimalPlaces(step));
  function stepValue(index: number) {
    const raw = min + index * step;
    return precision <= 100 ? Number(raw.toFixed(precision)) : raw;
  }

  function snap(input: number) {
    if (!Number.isFinite(input)) throw new RangeError('Slider value must be finite');
    const bounded = Math.min(max, Math.max(min, input));
    // Subtraction can put a half-step just below the tie, e.g. (1.15 - 1) / 0.1.
    const distance = bounded - min;
    const epsilon = Number.EPSILON * Math.max(Math.abs(bounded), Math.abs(min), distance);
    // Don't let the rounding correction itself advance a step at large magnitudes.
    if (epsilon >= step / 2) return bounded;
    const index = Math.round(distance / step + epsilon / step);
    const nearest = stepValue(index);
    return nearest > max ? stepValue(index - 1) : nearest;
  }

  const [local] = useState(() => {
    if (controlled !== undefined) return null;
    const initial = snap(defaultValue ?? min / 2 + max / 2);
    return { field: new Field(initial), initial };
  });
  const subscribe = useFieldSubscription(local?.field ?? null);
  function read() {
    if (local && controlled === undefined) return local.field.get();
    if (!local && controlled !== undefined) return controlled;
    throw new Error(
      'useSlider cannot switch between controlled and uncontrolled modes while mounted',
    );
  }

  const current = useSyncExternalStore(subscribe, read, read);
  const value = snap(current);
  const resetValue = local ? snap(local.initial) : value;
  // A narrowed range also constrains the stored value when the range later widens.
  useLayoutEffect(() => {
    if (local && current !== value) local.field.set(value);
  }, [local, current, value]);

  function getValue() {
    return local?.field.get() ?? value;
  }

  function setValue(input: number) {
    if (disabled || !Number.isFinite(input)) return;
    const next = snap(input);
    if (next === getValue()) return;
    local?.field.set(next);
    onValueChange?.(next);
  }

  const reset = useCallback(() => {
    local?.field.set(resetValue);
  }, [local, resetValue]);

  return {
    value,
    min,
    max,
    step,
    disabled,
    setValue,
    increment: () => setValue(getValue() + step),
    decrement: () => setValue(getValue() - step),
    reset,
    resetValue,
    attributes: {
      type: 'range',
      min,
      max,
      step,
      value,
      disabled,
      'data-disabled': disabled ? '' : undefined,
    } as const,
  };
}

export type UseSliderReturn = ReturnType<typeof useSlider>;
