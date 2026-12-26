'use client';

import { Field } from '@kingne/ui-engine-core';
import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useFieldSubscription } from '../use-field';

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
  const keys = new Set<string>();
  const enabled: string[] = [];
  for (const item of items) {
    if (keys.has(item.value)) throw new Error(`Duplicate toggle value: ${item.value}`);
    keys.add(item.value);
    if (!disabled && !item.disabled) enabled.push(item.value);
  }

  const [initialType] = useState(type);
  if (initialType !== type) throw new Error('useToggleGroup cannot change type while mounted');
  const [local] = useState(() => {
    if (controlled !== undefined) return null;
    const initial =
      options.type === 'multiple'
        ? [...(options.defaultValue ?? [])]
        : (options.defaultValue ?? null);
    return new Field<string | null | readonly string[]>(initial);
  });
  function read() {
    if (local && controlled === undefined) return local.get();
    if (!local && controlled !== undefined) return controlled;
    throw new Error('useToggleGroup cannot switch between controlled and uncontrolled modes');
  }
  const current = useSyncExternalStore(useFieldSubscription(local), read, read);
  const selected = new Set(typeof current === 'string' ? [current] : current);
  const active = Array.from(keys).filter((key) => selected.has(key));
  const value = type === 'multiple' ? active : (active[0] ?? null);

  // Remove stale selections when their items leave the group, without notifying the caller.
  useLayoutEffect(() => {
    if (local && selected.size !== active.length) local.set(value);
  }, [local, selected.size, active.length, value]);

  function toggle(key: string) {
    if (!enabled.includes(key)) return;
    const previous = read();
    if (options.type === 'multiple') {
      const next = new Set(typeof previous === 'string' ? [previous] : previous);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      const ordered = Array.from(keys).filter((item) => next.has(item));
      local?.set([...ordered]);
      options.onValueChange?.(ordered);
    } else {
      const next = previous === key ? null : key;
      local?.set(next);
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
  const tabStop = focused !== undefined && enabled.includes(focused) ? focused : entry;
  useLayoutEffect(() => {
    if (focused === undefined || focused === tabStop) return;
    setFocused(undefined);
    if (tabStop !== undefined) buttons.current.get(tabStop)?.focus();
  }, [focused, tabStop]);

  function move(from: string, key: string, rtl = false) {
    const index = enabled.indexOf(from);
    if (index === -1) return false;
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
    isDisabled: (key: string) => !enabled.includes(key),
    isPressed: (key: string) => keys.has(key) && selected.has(key),
  };
}

export type UseToggleGroupReturn = ReturnType<typeof useToggleGroup>;
