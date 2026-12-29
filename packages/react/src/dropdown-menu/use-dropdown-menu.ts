'use client';

import { useCallback, useId, useRef, useState } from 'react';
import { useControllableField } from '../use-field';
import { useOptionIndex } from '../use-option-index';

export interface DropdownMenuOption {
  value: string;
  disabled?: boolean;
}

export type UseDropdownMenuOptions<Item extends DropdownMenuOption = DropdownMenuOption> = {
  items: readonly Item[];
  disabled?: boolean;
  onSelect?: (value: string) => void;
} & (
  | { open: boolean; defaultOpen?: never; onOpenChange: (next: boolean) => void }
  | { open?: never; defaultOpen?: boolean; onOpenChange?: (next: boolean) => void }
);

export function useDropdownMenu<Item extends DropdownMenuOption>(
  options: UseDropdownMenuOptions<Item>,
) {
  const {
    items,
    disabled = false,
    open: controlled,
    defaultOpen = false,
    onOpenChange,
    onSelect,
  } = options;
  const id = useId();
  const [trigger, registerTrigger] = useState<HTMLButtonElement | null>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const initialFocus = useRef<'first' | 'last'>('first');
  const {
    value: open,
    read,
    local,
  } = useControllableField('useDropdownMenu', controlled, () => defaultOpen);

  const { positions, enabled, isEnabled } = useOptionIndex('menu', items);

  const first = enabled[0];
  const last = enabled[enabled.length - 1];
  const registerItem = useCallback((value: string, button: HTMLButtonElement) => {
    buttons.current.set(value, button);
    return () => {
      buttons.current.delete(value);
    };
  }, []);

  function focusItem(value: string | undefined) {
    if (value === undefined || !isEnabled(value)) return false;
    const button = buttons.current.get(value);
    if (!button) return false;
    button.focus();
    return true;
  }

  function focusInitial() {
    const target = initialFocus.current === 'last' ? last : first;
    initialFocus.current = 'first';
    return focusItem(target);
  }

  function request(next: boolean, edge: 'first' | 'last' = 'first') {
    if ((next && disabled) || read() === next) return;
    initialFocus.current = edge;
    local?.field.set(next);
    onOpenChange?.(next);
  }

  function openAt(edge: 'first' | 'last') {
    if (read()) focusItem(edge === 'last' ? last : first);
    else request(true, edge);
  }

  function targetForKey(value: string, key: string) {
    const index = positions.get(value);
    if (index === undefined) return;
    if (key === 'Home') return first;
    if (key === 'End') return last;
    if (key === 'ArrowDown') return enabled[(index + 1) % enabled.length];
    if (key === 'ArrowUp') return enabled[(index + enabled.length - 1) % enabled.length];
  }

  function select(value: string) {
    if (!read() || !isEnabled(value)) return;
    onSelect?.(value);
    request(false);
  }

  function getItemAttributes(value: string) {
    const unavailable = !isEnabled(value);
    return {
      type: 'button',
      role: 'menuitem',
      tabIndex: -1,
      disabled: unavailable,
      'aria-disabled': unavailable,
    } as const;
  }

  return {
    open,
    trigger,
    registerTrigger,
    registerItem,
    focusItem,
    focusInitial,
    openAt,
    targetForKey,
    show: () => request(true),
    close: () => request(false),
    toggle: () => request(!read()),
    select,
    getItemAttributes,
    triggerAttributes: {
      id: `${id}-trigger`,
      type: 'button',
      disabled,
      'aria-haspopup': 'menu',
      'aria-expanded': open,
      'aria-controls': id,
    } as const,
    contentAttributes: {
      id,
      role: 'menu',
      tabIndex: -1,
      'aria-labelledby': `${id}-trigger`,
    } as const,
  };
}

export type UseDropdownMenuReturn = ReturnType<typeof useDropdownMenu>;
