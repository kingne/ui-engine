'use client';

import { Field } from '@kingne/ui-engine-core';
import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useFieldSubscription } from '../use-field';

export interface RadioGroupOption {
  value: string;
  disabled?: boolean;
}

export type UseRadioGroupOptions<Item extends RadioGroupOption = RadioGroupOption> = {
  items: readonly Item[];
  name?: string;
  form?: string;
  disabled?: boolean;
  required?: boolean;
} & (
  | { value: string | null; defaultValue?: never; onValueChange: (next: string) => void }
  | { value?: never; defaultValue?: string | null; onValueChange?: (next: string) => void }
);

export function useRadioGroup<Item extends RadioGroupOption>(options: UseRadioGroupOptions<Item>) {
  const {
    items,
    name,
    form,
    disabled = false,
    required = false,
    value: controlled,
    defaultValue = null,
    onValueChange,
  } = options;
  const [local] = useState(() =>
    controlled === undefined
      ? { field: new Field<string | null>(defaultValue), initial: defaultValue }
      : null,
  );
  const subscribe = useFieldSubscription(local?.field ?? null);

  function read() {
    if (local && controlled === undefined) return local.field.get();
    if (!local && controlled !== undefined) return controlled;
    throw new Error(
      'useRadioGroup cannot switch between controlled and uncontrolled modes while mounted',
    );
  }

  const availability = new Map<string, boolean>();
  const enabled: string[] = [];
  for (const item of items) {
    if (availability.has(item.value)) throw new Error(`Duplicate radio value: ${item.value}`);
    availability.set(item.value, !item.disabled);
    if (!item.disabled) enabled.push(item.value);
  }

  const current = useSyncExternalStore(subscribe, read, read);
  function availableValue(key: string | null) {
    return key !== null && availability.get(key) ? key : null;
  }

  const value = availableValue(current);
  const resetValue = local ? availableValue(local.initial) : value;
  const tabStop = value ?? enabled[0];
  const inputs = useRef(new Map<string, HTMLInputElement>());
  const focused = useRef<string | null>(null);
  const committed = useRef(value);

  const registerItem = useCallback((key: string, input: HTMLInputElement) => {
    inputs.current.set(key, input);
    return () => {
      inputs.current.delete(key);
    };
  }, []);

  // Removing an option must not silently select another one or restore a stale local value.
  useLayoutEffect(() => {
    committed.current = value;
    if (local && current !== value) local.field.set(value);
    const previous = focused.current;
    if (previous === null || (!disabled && availability.get(previous))) return;
    focused.current = null;
    if (!disabled && tabStop !== undefined) inputs.current.get(tabStop)?.focus();
  });

  function select(next: string) {
    if (disabled || !availability.get(next) || read() === next) return;
    local?.field.set(next);
    onValueChange?.(next);
  }

  function targetForKey(from: string, key: string, rtl = false) {
    if (disabled) return;
    const index = enabled.indexOf(from);
    if (index < 0) return;
    if (key === 'Home') return enabled[0];
    if (key === 'End') return enabled[enabled.length - 1];
    if (key === 'ArrowUp' || key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
      return enabled[index - 1] ?? enabled[enabled.length - 1];
    }
    if (key === 'ArrowDown' || key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
      return enabled[index + 1] ?? enabled[0];
    }
  }

  function getItemAttributes(key: string) {
    const unavailable = disabled || !availability.get(key);
    return {
      type: 'radio',
      name,
      form,
      value: key,
      disabled: unavailable,
      checked: value === key,
      tabIndex: !unavailable && key === tabStop ? 0 : -1,
      // Without a name, browsers validate each input separately.
      required: required && !unavailable && (!!name || key === tabStop),
      'data-checked': value === key ? '' : undefined,
      'data-disabled': unavailable ? '' : undefined,
    } as const;
  }

  return {
    value,
    disabled,
    form,
    name,
    required,
    tabStop,
    resetValue,
    select,
    targetForKey,
    getItemAttributes,
    registerItem,
    getItemNode: (key: string) => inputs.current.get(key),
    setFocused(key: string | null) {
      focused.current = key;
    },
    restoreChecked() {
      for (const [key, input] of inputs.current) input.checked = key === committed.current;
    },
    reset() {
      local?.field.set(resetValue);
    },
  };
}

export type UseRadioGroupReturn = ReturnType<typeof useRadioGroup>;
