'use client';

import { useCallback } from 'react';
import { useControllableField } from '../use-field';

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
  const { value, read, local } = useControllableField(
    'useColorPicker',
    controlled === undefined ? undefined : normalize(controlled),
    () => normalize(defaultValue),
  );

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
