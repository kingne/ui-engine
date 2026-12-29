'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useControllableField } from '../use-field';
import { useOptionIndex } from '../use-option-index';

export interface ToggleGroupOption {
  value: string;
  disabled?: boolean;
}

type Selection<T, Next = T> =
  | { value: T; defaultValue?: never; onValueChange: (value: Next) => void }
  | { value?: never; defaultValue?: T; onValueChange?: (value: Next) => void };

export type UseToggleGroupOptions<Item extends ToggleGroupOption = ToggleGroupOption> = {
  items: readonly Item[];
  orientation?: 'horizontal' | 'vertical';
  disabled?: boolean;
} & (
  | ({ type?: 'single' } & Selection<string | null>)
  | ({ type: 'multiple' } & Selection<readonly string[], string[]>)
);

export function useToggleGroup<Item extends ToggleGroupOption>(
  options: UseToggleGroupOptions<Item>,
) {
  const {
    items,
    value: controlled,
    disabled = false,
    orientation = 'horizontal',
    type = 'single',
  } = options;
  const { positions, enabled, isEnabled } = useOptionIndex('toggle', items, disabled);

  const [initialType] = useState(type);
  if (initialType !== type) throw new Error('useToggleGroup cannot change type while mounted');
  const {
    value: current,
    read,
    local,
  } = useControllableField<string | null | readonly string[]>('useToggleGroup', controlled, () =>
    options.type === 'multiple'
      ? [...(options.defaultValue ?? [])]
      : (options.defaultValue ?? null),
  );

  const selected = new Set(typeof current === 'string' ? [current] : current);
  const active = Array.from(positions.keys()).filter((key) => selected.has(key));
  const value = type === 'multiple' ? active : (active[0] ?? null);

  // Remove stale selections when their items leave the group, without notifying the caller.
  useLayoutEffect(() => {
    if (local && selected.size !== active.length) local.field.set(value);
  }, [local, selected.size, active.length, value]);

  function toggle(key: string) {
    if (!isEnabled(key)) return;
    const previous = read();
    if (options.type === 'multiple') {
      const next = new Set(typeof previous === 'string' ? [previous] : previous);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      const ordered = Array.from(positions.keys()).filter((item) => next.has(item));
      local?.field.set([...ordered]);
      options.onValueChange?.(ordered);
    } else {
      const next = previous === key ? null : key;
      local?.field.set(next);
      options.onValueChange?.(next);
    }
  }

  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const registerItem = useCallback((key: string, node: HTMLButtonElement) => {
    buttons.current.set(key, node);
    return () => {
      buttons.current.delete(key);
    };
  }, []);
  const [focused, setFocused] = useState<string>();
  const entry = enabled.find((key) => selected.has(key)) ?? enabled[0];
  const tabStop = focused !== undefined && isEnabled(focused) ? focused : entry;
  useLayoutEffect(() => {
    if (focused === undefined || focused === tabStop) return;
    setFocused(undefined);
    if (tabStop !== undefined) buttons.current.get(tabStop)?.focus();
  }, [focused, tabStop]);

  function move(from: string, key: string, rtl = false) {
    const index = positions.get(from);
    if (index === undefined) return false;
    const back = orientation === 'vertical' ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    const forward = orientation === 'vertical' ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    let target: string | undefined;
    if (key === 'Home') target = enabled[0];
    else if (key === 'End') target = enabled[enabled.length - 1];
    else if (key === forward) target = enabled[(index + 1) % enabled.length];
    else if (key === back) target = enabled[(index + enabled.length - 1) % enabled.length];
    if (target === undefined) return false;
    buttons.current.get(target)?.focus();
    return true;
  }
  return {
    value,
    type,
    disabled,
    orientation,
    toggle,
    registerItem,
    move,
    setFocused,
    tabStop,
    isDisabled: (key: string) => !isEnabled(key),
    isPressed: (key: string) => positions.has(key) && selected.has(key),
  };
}

export type UseToggleGroupReturn = ReturnType<typeof useToggleGroup>;
