'use client';

import { useLayoutEffect } from 'react';
import type { SelectItem } from '../select';
import { useControllableField } from '../use-field';

export interface CascadeSelectItem extends SelectItem {
  children?: readonly CascadeSelectItem[];
}

export type UseCascadeSelectOptions = {
  items: readonly CascadeSelectItem[];
  disabled?: boolean;
  name?: string;
  form?: string;
} & (
  | { value: readonly string[]; defaultValue?: never; onValueChange: (path: string[]) => void }
  | { value?: never; defaultValue?: readonly string[]; onValueChange?: (path: string[]) => void }
);

const empty: readonly CascadeSelectItem[] = [];

// Only visit the selected branch. Values need to be unique among siblings.
function resolve(items: readonly CascadeSelectItem[], path: readonly string[]) {
  const levels = [items];
  const selected: CascadeSelectItem[] = [];
  for (const key of path) {
    const item = items.find((option) => option.value === key);
    if (!item || item.disabled) break;
    selected.push(item);
    if (!item.children?.length) break;
    items = item.children;
    levels.push(items);
  }
  return { levels, selected, complete: selected.length === levels.length };
}

export function useCascadeSelect(options: UseCascadeSelectOptions) {
  const { items, disabled = false, name, form, onValueChange } = options;
  const {
    value: current,
    read,
    local,
  } = useControllableField<readonly string[]>('useCascadeSelect', options.value, () => [
    ...(options.defaultValue ?? []),
  ]);
  const { levels, selected, complete } = resolve(items, current);
  const value = current.slice(0, selected.length);

  // A removed branch must not reappear selected when the options return.
  useLayoutEffect(() => {
    if (local && current.length !== selected.length) {
      local.field.set(current.slice(0, selected.length));
    }
  }, [local, current, selected.length]);

  function choose(index: number, key: string) {
    if (disabled) return;
    const path = read();
    const live = resolve(items, path);
    if (live.selected[index]?.value === key) return;
    const item = live.levels[index]?.find((option) => option.value === key);
    if (!item || item.disabled) return;
    commit([...path.slice(0, index), key]);
  }

  function selectPath(next: string[]) {
    if (disabled) return;
    const target = resolve(items, next);
    if (!target.complete || target.selected.length !== next.length) return;
    const path = read();
    if (next.length === path.length && next.every((key, index) => path[index] === key)) return;
    commit(next);
  }

  function commit(next: string[]) {
    local?.field.set([...next]);
    onValueChange?.(next);
  }

  function getLevelProps(index: number) {
    const options = levels[index] ?? empty;
    return {
      items: options,
      disabled: disabled || !options.length,
      value: value[index] ?? null,
      form,
      name: complete ? name : undefined,
    };
  }

  function clear() {
    if (!disabled && read().length) commit([]);
  }

  function reset() {
    if (local) local.field.set(local.initial);
  }

  return {
    value,
    selected,
    levels,
    complete,
    disabled,
    form,
    choose,
    selectPath,
    getLevelProps,
    clear,
    reset,
  };
}

export type UseCascadeSelectReturn = ReturnType<typeof useCascadeSelect>;
