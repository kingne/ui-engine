'use client';

import { Field } from '@kingne/ui-engine-core';
import { useId, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { useField, useFieldState, useFieldSubscription } from '../use-field';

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
  const [initial] = useState(options.defaultValue ?? null);
  const [local] = useState(() =>
    controlled === undefined ? new Field<string | null>(initial) : null,
  );
  const [visibility] = useState(() =>
    controlledOpen === undefined ? new Field(options.defaultOpen ?? false) : null,
  );
  const highlight = useFieldState<string | null>(null);
  const highlighted = useField(highlight);

  const byValue = new Map<string, SelectItem>();
  for (const item of items) {
    if (byValue.has(item.value)) throw new Error(`Duplicate select value: ${item.value}`);
    byValue.set(item.value, item);
  }
  const enabled: string[] = [];
  for (const item of visibleItems) {
    if (!item.disabled) enabled.push(item.value);
  }
  const available = new Set(enabled);

  function readValue() {
    if (local && controlled === undefined) return local.get();
    if (!local && controlled !== undefined) return controlled;
    throw new Error('useSelect cannot switch value between controlled and uncontrolled modes');
  }

  function readOpen() {
    if (visibility && controlledOpen === undefined) return visibility.get();
    if (!visibility && controlledOpen !== undefined) return controlledOpen;
    throw new Error('useSelect cannot switch open between controlled and uncontrolled modes');
  }

  const current = useSyncExternalStore(useFieldSubscription(local), readValue, readValue);
  const expanded = useSyncExternalStore(useFieldSubscription(visibility), readOpen, readOpen);
  const open = expanded && !disabled;
  const selected = current === null ? undefined : byValue.get(current);
  const value = selected?.value ?? null;

  function activeValue(candidate: string | null) {
    if (candidate !== null && available.has(candidate)) return candidate;
    if (value !== null && available.has(value)) return value;
    return enabled[0] ?? null;
  }

  const active = open ? activeValue(highlighted) : null;
  const optionId = (key: string) => `${id}-option-${encodeURIComponent(key)}`;

  // Don't restore a stale selection or highlight when a removed option comes back.
  useLayoutEffect(() => {
    if (local && current !== value) local.set(value);
    if (highlighted !== null && highlighted !== active) highlight.set(active);
    if (disabled) visibility?.set(false);
  }, [current, value, local, highlighted, active, highlight, disabled, visibility]);

  function requestOpen(next: boolean) {
    if ((next && disabled) || readOpen() === next) return;
    visibility?.set(next);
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
      next = value !== null && available.has(value) ? value : key === 'ArrowUp' ? last : first;
    } else {
      const from = activeValue(highlight.get());
      const index = from === null ? 0 : enabled.indexOf(from);
      next = key === 'ArrowDown' ? (enabled[index + 1] ?? first) : (enabled[index - 1] ?? last);
    }
    highlight.set(next ?? null);
    requestOpen(true);
  }

  function choose(next: string) {
    if (disabled || !available.has(next)) return;
    if (readValue() !== next) {
      local?.set(next);
      onValueChange?.(next);
    }
    requestOpen(false);
  }

  function reset() {
    local?.set(initial);
    visibility?.set(false);
    highlight.set(null);
  }

  function getOptionAttributes(key: string) {
    const unavailable = disabled || !available.has(key);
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
