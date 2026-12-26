'use client';

import { Field } from '@kingne/ui-engine-core';
import { useCallback, useState, useSyncExternalStore } from 'react';
import { useFieldSubscription } from '../use-field';

export type UseColorPickerOptions = { disabled?: boolean } & (
  | { value: string; defaultValue?: never; onValueChange: (next: string) => void }
  | { value?: never; defaultValue?: string; onValueChange?: (next: string) => void }
);

function normalize(color: string) {
  if (!/^#[0-9a-f]{6}$/i.test(color)) throw new RangeError('ColorPicker requires #rrggbb');
  return color.toLowerCase();
}

export function useColorPicker(options: UseColorPickerOptions = {}) {
  const { value: controlled, defaultValue = '#000000', disabled = false, onValueChange } = options;
  const [local] = useState(() => {
    if (controlled !== undefined) return null;
    const initial = normalize(defaultValue);
    return { initial, field: new Field(initial) };
  });
  function read() {
    if (local && controlled === undefined) return local.field.get();
    if (!local && controlled !== undefined) return normalize(controlled);
    throw new Error('useColorPicker cannot switch between controlled and uncontrolled modes');
  }
  const value = useSyncExternalStore(useFieldSubscription(local?.field ?? null), read, read);
  function setValue(color: string) {
    if (disabled) return;
    const next = normalize(color);
    if (next === read()) return;
    local?.field.set(next);
    onValueChange?.(next);
  }
  const reset = useCallback(() => {
    if (local) local.field.set(local.initial);
  }, [local]);

  return {
    value,
    disabled,
    setValue,
    reset,
    resetValue: local?.initial,
    attributes: { type: 'color', value, disabled } as const,
  };
}
export type UseColorPickerReturn = ReturnType<typeof useColorPicker>;
