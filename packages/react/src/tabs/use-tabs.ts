'use client';

import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import { useControllableField } from '../use-field';
import { useOptionIndex } from '../use-option-index';

export interface TabOption {
  value: string;
  disabled?: boolean;
}

export type UseTabsOptions<Item extends TabOption = TabOption> = {
  items: readonly Item[];
  orientation?: 'horizontal' | 'vertical';
  activationMode?: 'automatic' | 'manual';
} & (
  | { value: string; defaultValue?: never; onValueChange: (value: string) => void }
  | { value?: never; defaultValue?: string; onValueChange?: (value: string) => void }
);

export function useTabs(options: UseTabsOptions) {
  const {
    items,
    value: controlled,
    defaultValue,
    onValueChange,
    orientation = 'horizontal',
    activationMode = 'automatic',
  } = options;
  const id = useId();
  const { positions, enabled, isEnabled } = useOptionIndex('tab', items);

  const {
    value: current,
    read,
    local,
  } = useControllableField<string | undefined>(
    'useTabs',
    controlled,
    () => defaultValue ?? enabled[0],
  );

  const value =
    current !== undefined && isEnabled(current) ? current : local ? enabled[0] : undefined;

  // A removed or disabled local selection must not reappear when its tab returns.
  useLayoutEffect(() => {
    if (local && current !== value) local.field.set(value);
  }, [local, current, value]);

  // Manual activation lets the keyboard focus move independently of selection.
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const [focused, setFocused] = useState<string>();
  const entry = value ?? enabled[0];
  const hasFocus = focused !== undefined && isEnabled(focused);
  const tabStop = hasFocus ? focused : entry;

  const registerTrigger = useCallback((key: string, node: HTMLButtonElement) => {
    buttons.current.set(key, node);
    return () => {
      buttons.current.delete(key);
    };
  }, []);

  function focusTrigger(key: string) {
    buttons.current.get(key)?.focus();
  }

  useLayoutEffect(() => {
    if (focused === undefined || hasFocus) return;
    setFocused(undefined);
    if (entry !== undefined) buttons.current.get(entry)?.focus();
  }, [focused, hasFocus, entry]);

  function select(next: string) {
    if (!isEnabled(next) || next === read()) return;
    local?.field.set(next);
    onValueChange?.(next);
  }

  function targetForKey(from: string, key: string, rtl = false) {
    const index = positions.get(from);
    if (index === undefined) return;
    if (key === 'Home') return enabled[0];
    if (key === 'End') return enabled[enabled.length - 1];

    const previous = orientation === 'vertical' ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    const next = orientation === 'vertical' ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    if (key !== previous && key !== next) return;
    const offset = key === next ? 1 : -1;
    return enabled[(index + offset + enabled.length) % enabled.length];
  }

  const tabId = (key: string) => `${id}-tab-${encodeURIComponent(key)}`;
  const panelId = (key: string) => `${id}-panel-${encodeURIComponent(key)}`;

  function getTabAttributes(item: TabOption, tabStop = value ?? enabled[0]) {
    return {
      id: tabId(item.value),
      type: 'button',
      role: 'tab',
      disabled: item.disabled ?? false,
      tabIndex: item.value === tabStop ? 0 : -1,
      'aria-selected': item.value === value,
      'aria-controls': panelId(item.value),
    } as const;
  }

  function getPanelAttributes(key: string) {
    return {
      id: panelId(key),
      role: 'tabpanel',
      'aria-labelledby': tabId(key),
      tabIndex: 0,
      hidden: key !== value,
    } as const;
  }

  return {
    value,
    enabled,
    isEnabled,
    orientation,
    activationMode,
    tabStop,
    setFocused,
    registerTrigger,
    focusTrigger,
    select,
    targetForKey,
    listAttributes: { role: 'tablist', 'aria-orientation': orientation } as const,
    getTabAttributes,
    getPanelAttributes,
  };
}

export type UseTabsReturn = ReturnType<typeof useTabs>;
