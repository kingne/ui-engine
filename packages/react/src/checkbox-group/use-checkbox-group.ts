'use client';

import { Field } from '@kingne/ui-engine-core';
import { useLayoutEffect, useState, useSyncExternalStore } from 'react';
import type { CheckboxState } from '../checkbox';
import { useFieldSubscription } from '../use-field';

export interface CheckboxGroupOption {
  value: string;
  disabled?: boolean;
}

export type CheckboxValueOptions =
  | { value: readonly string[]; defaultValue?: never; onValueChange: (next: string[]) => void }
  | { value?: never; defaultValue?: readonly string[]; onValueChange?: (next: string[]) => void };

export type CheckboxSelectionOptions = CheckboxValueOptions & {
  name?: string;
  form?: string;
  disabled?: boolean;
};

export type UseCheckboxGroupOptions<Item extends CheckboxGroupOption = CheckboxGroupOption> =
  CheckboxSelectionOptions & { items: readonly Item[] };

export function useCheckboxGroup<Item extends CheckboxGroupOption>(
  options: UseCheckboxGroupOptions<Item>,
) {
  return useCheckboxGroupState(options, 'complete').group;
}

export function useCheckboxGroupState<Item extends CheckboxGroupOption>(
  options: UseCheckboxGroupOptions<Item>,
  scope: 'complete' | 'page',
  // A Transfer can change the page synchronously before React renders it again.
  readPageKeys?: () => ReadonlySet<string>,
) {
  const {
    items,
    value: controlled,
    defaultValue = [],
    disabled = false,
    name,
    form,
    onValueChange,
  } = options;
  const [local] = useState(() => {
    if (controlled !== undefined) return null;
    const initial = [...defaultValue];
    return { field: new Field<readonly string[]>(initial), initial };
  });
  const subscribe = useFieldSubscription(local?.field ?? null);

  function read() {
    if (local && controlled === undefined) return local.field.get();
    if (!local && controlled !== undefined) return controlled;
    throw new Error(
      `${scope === 'page' ? 'useRowSelection' : 'useCheckboxGroup'} cannot switch between controlled and uncontrolled modes while mounted`,
    );
  }

  const current = useSyncExternalStore(subscribe, read, read);
  const selected = new Set(current);
  const keys = new Set<string>();
  const enabled = new Set<string>();
  const value: string[] = [];
  let count = 0;
  for (const item of items) {
    if (keys.has(item.value)) throw new Error(`Duplicate checkbox value: ${item.value}`);
    keys.add(item.value);
    if (!item.disabled) enabled.add(item.value);
    if (selected.has(item.value)) {
      value.push(item.value);
      if (!item.disabled) count++;
    }
  }
  const allChecked: CheckboxState =
    count === 0 ? false : count === enabled.size ? true : 'indeterminate';

  // Only a complete collection can tell us which selections were deleted.
  const pruned = scope === 'complete' && current.length !== value.length ? value : null;
  useLayoutEffect(() => {
    if (local && pruned) local.field.set(pruned);
  }, [local, pruned]);

  function commit(next: Set<string>) {
    // Page changes keep off-page keys in selection order.
    const ordered = scope === 'page' ? [...next] : Array.from(keys).filter((key) => next.has(key));
    // The caller may edit the array it receives. Keep the Field snapshot separate.
    local?.field.set([...ordered]);
    onValueChange?.(ordered);
  }

  function updateItem(key: string, checked?: boolean) {
    if (disabled || !(readPageKeys?.() ?? enabled).has(key)) return;
    const next = new Set(read());
    const previous = next.has(key);
    const wanted = checked ?? !previous;
    if (previous === wanted) return;
    if (wanted) next.add(key);
    else next.delete(key);
    commit(next);
  }

  function setAll(checked: boolean) {
    if (disabled) return;
    const next = new Set(read());
    const size = next.size;
    for (const key of readPageKeys?.() ?? enabled) {
      if (checked) next.add(key);
      else next.delete(key);
    }
    if (size !== next.size) commit(next);
  }

  const group = {
    value,
    disabled,
    name,
    form,
    allChecked,
    allDisabled: disabled || enabled.size === 0,
    isChecked: (key: string) => keys.has(key) && selected.has(key),
    isDisabled: (key: string) => disabled || !enabled.has(key),
    toggle: (key: string) => updateItem(key),
    setChecked: (key: string, checked: boolean) => updateItem(key, checked),
    selectAll: () => setAll(true),
    clearAll: () => setAll(false),
    reset() {
      if (local) local.field.set(local.initial);
    },
  };
  return { group, selected, read, commit };
}

export type UseCheckboxGroupReturn = ReturnType<typeof useCheckboxGroup>;
