'use client';

import { useCallback, useId, useLayoutEffect, useRef } from 'react';
import { useControllableField } from '../use-field';
import { useOptionIndex } from '../use-option-index';

export interface AccordionOption {
  value: string;
  disabled?: boolean;
}

export type UseAccordionOptions<Item extends AccordionOption = AccordionOption> = {
  items: readonly Item[];
  multiple?: boolean;
  disabled?: boolean;
} & (
  | { value: readonly string[]; defaultValue?: never; onValueChange: (next: string[]) => void }
  | { value?: never; defaultValue?: readonly string[]; onValueChange?: (next: string[]) => void }
);

export function useAccordion<Item extends AccordionOption>(options: UseAccordionOptions<Item>) {
  const {
    items,
    multiple = false,
    disabled = false,
    value: controlled,
    defaultValue = [],
    onValueChange,
  } = options;
  const id = useId();
  const {
    value: current,
    read,
    local,
  } = useControllableField<readonly string[]>('useAccordion', controlled, () => [...defaultValue]);

  const { positions, enabled, isEnabled } = useOptionIndex('accordion', items, disabled);

  function inItemOrder(values: ReadonlySet<string>) {
    const result: string[] = [];
    for (const key of positions.keys()) {
      if (!values.has(key)) continue;
      result.push(key);
      if (!multiple) break;
    }
    return result;
  }

  const value = inItemOrder(new Set(current));
  const expanded = new Set(value);
  // Removed items and extra single-mode entries must not reopen when options change.
  const pruned = current.length === value.length ? null : value;
  useLayoutEffect(() => {
    if (local && pruned) local.field.set(pruned);
  }, [local, pruned]);

  function toggle(key: string) {
    if (!isEnabled(key)) return;
    const next = new Set(read());
    let ordered: string[];
    if (multiple) {
      if (next.has(key)) next.delete(key);
      else next.add(key);
      ordered = inItemOrder(next);
    } else {
      ordered = inItemOrder(next)[0] === key ? [] : [key];
    }
    local?.field.set(ordered);
    onValueChange?.([...ordered]);
  }

  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const registerTrigger = useCallback((key: string, button: HTMLButtonElement) => {
    buttons.current.set(key, button);
    return () => {
      buttons.current.delete(key);
    };
  }, []);
  const focusTrigger = useCallback((key: string) => {
    buttons.current.get(key)?.focus();
  }, []);

  function targetForKey(from: string, key: string) {
    const index = positions.get(from);
    if (index === undefined) return;
    if (key === 'Home') return enabled[0];
    if (key === 'End') return enabled[enabled.length - 1];
    if (key === 'ArrowUp') return enabled[index - 1] ?? enabled[enabled.length - 1];
    if (key === 'ArrowDown') return enabled[index + 1] ?? enabled[0];
  }

  const triggerId = (key: string) => `${id}-trigger-${encodeURIComponent(key)}`;
  const panelId = (key: string) => `${id}-panel-${encodeURIComponent(key)}`;

  function getTriggerAttributes(key: string) {
    return {
      type: 'button',
      id: triggerId(key),
      disabled: !isEnabled(key),
      'aria-expanded': expanded.has(key),
      'aria-controls': panelId(key),
    } as const;
  }

  function getPanelAttributes(key: string) {
    return {
      id: panelId(key),
      role: 'region',
      'aria-labelledby': triggerId(key),
      hidden: !expanded.has(key),
    } as const;
  }

  return {
    value,
    multiple,
    disabled,
    toggle,
    isExpanded: (key: string) => expanded.has(key),
    targetForKey,
    registerTrigger,
    focusTrigger,
    getTriggerAttributes,
    getPanelAttributes,
  };
}

export type UseAccordionReturn = ReturnType<typeof useAccordion>;
