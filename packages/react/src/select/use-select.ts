'use client';

import { useId, useLayoutEffect, useMemo, useState } from 'react';
import { useControllableField, useField, useFieldState } from '../use-field';
import { useOptionIndex } from '../use-option-index';

export interface SelectItem {
  value: string;
  label: string;
  disabled?: boolean;
}

export type UseSelectOptions<Item extends SelectItem = SelectItem> = {
  items: readonly Item[];
  disabled?: boolean;
} & (
  | { value: string | null; defaultValue?: never; onValueChange: (value: string) => void }
  | { value?: never; defaultValue?: string; onValueChange?: (value: string) => void }
) &
  (
    | { open: boolean; defaultOpen?: never; onOpenChange: (open: boolean) => void }
    | { open?: never; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void }
  );

export function useSelect(options: UseSelectOptions) {
  return useSelectState<HTMLButtonElement>(options, options.items);
}

// Selection belongs to the full collection. Only visible items participate in navigation.
export function useSelectState<Trigger extends HTMLButtonElement | HTMLInputElement>(
  options: UseSelectOptions,
  visibleItems: readonly SelectItem[],
  inputId?: string,
) {
  const {
    items,
    disabled = false,
    value: controlled,
    open: controlledOpen,
    onValueChange,
    onOpenChange,
  } = options;
  const id = useId();
  const [trigger, registerTrigger] = useState<Trigger | null>(null);
  const triggerId = inputId ?? `${id}-trigger`;
  const {
    value: current,
    read: readValue,
    local,
  } = useControllableField<string | null>(
    'useSelect (value)',
    controlled,
    () => options.defaultValue ?? null,
  );
  const {
    value: expanded,
    read: readOpen,
    local: visibility,
  } = useControllableField('useSelect (open)', controlledOpen, () => options.defaultOpen ?? false);
  const highlight = useFieldState<string | null>(null);
  const highlighted = useField(highlight);

  const byValue = useMemo(() => {
    const all = new Map<string, SelectItem>();
    for (const item of items) {
      if (all.has(item.value)) throw new Error(`Duplicate select value: ${item.value}`);
      all.set(item.value, item);
    }
    return all;
  }, [items]);
  const { positions, enabled, isEnabled } = useOptionIndex('select', visibleItems);

  const open = expanded && !disabled;
  const selected = current === null ? undefined : byValue.get(current);
  const value = selected?.value ?? null;

  function activeIndex(candidate: string | null) {
    const cursor = candidate === null ? undefined : positions.get(candidate);
    const selection = value === null ? undefined : positions.get(value);
    return cursor ?? selection ?? 0;
  }

  const active = open ? (enabled[activeIndex(highlighted)] ?? null) : null;
  const optionId = (key: string) => `${id}-option-${encodeURIComponent(key)}`;

  // Don't restore a stale selection or highlight when a removed option comes back.
  useLayoutEffect(() => {
    if (local && current !== value) local.field.set(value);
    if (highlighted !== null && highlighted !== active) highlight.set(active);
    if (disabled) visibility?.field.set(false);
  }, [current, value, local, highlighted, active, highlight, disabled, visibility]);

  function requestOpen(next: boolean) {
    if ((next && disabled) || readOpen() === next) return;
    visibility?.field.set(next);
    onOpenChange?.(next);
  }

  function move(key: 'ArrowDown' | 'ArrowUp' | 'Home' | 'End') {
    if (disabled || !enabled.length) return;
    const first = enabled[0];
    const last = enabled[enabled.length - 1];
    let next: string | undefined;
    if (key === 'Home') next = first;
    else if (key === 'End') next = last;
    else if (!readOpen()) {
      next = value !== null && isEnabled(value) ? value : key === 'ArrowUp' ? last : first;
    } else {
      const index = activeIndex(highlight.get());
      next = key === 'ArrowDown' ? (enabled[index + 1] ?? first) : (enabled[index - 1] ?? last);
    }
    highlight.set(next ?? null);
    requestOpen(true);
  }

  function choose(next: string) {
    if (disabled || !isEnabled(next)) return;
    if (readValue() !== next) {
      local?.field.set(next);
      onValueChange?.(next);
    }
    requestOpen(false);
  }

  function reset() {
    if (local) local.field.set(local.initial);
    visibility?.field.set(false);
    highlight.set(null);
  }

  function getOptionAttributes(key: string) {
    const unavailable = disabled || !isEnabled(key);
    return {
      id: optionId(key),
      type: 'button',
      role: 'option',
      tabIndex: -1,
      disabled: unavailable,
      'aria-selected': value === key,
      'aria-disabled': unavailable,
      'data-active': active === key ? '' : undefined,
    } as const;
  }

  return {
    value,
    selected,
    open,
    active,
    trigger,
    registerTrigger,
    choose,
    move,
    reset,
    show: () => requestOpen(true),
    close: () => requestOpen(false),
    toggle: () => requestOpen(!readOpen()),
    triggerAttributes: {
      id: triggerId,
      type: 'button',
      role: 'combobox',
      disabled,
      'aria-haspopup': 'listbox',
      'aria-controls': id,
      'aria-expanded': open,
      'aria-activedescendant': active === null ? undefined : optionId(active),
      'data-placeholder': selected ? undefined : '',
    } as const,
    contentAttributes: { id, role: 'listbox', 'aria-labelledby': triggerId } as const,
    getOptionAttributes,
  };
}

export type UseSelectReturn = ReturnType<typeof useSelect>;
