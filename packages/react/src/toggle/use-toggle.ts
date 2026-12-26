'use client';

import { Field } from '@kingne/ui-engine-core';
import { useState, useSyncExternalStore } from 'react';
import { useFieldSubscription } from '../use-field';

export type UseToggleOptions = { disabled?: boolean } & (
  | { pressed: boolean; defaultPressed?: never; onPressedChange: (next: boolean) => void }
  | { pressed?: never; defaultPressed?: boolean; onPressedChange?: (next: boolean) => void }
);

export interface ToggleAttributes {
  type: 'button';
  disabled: boolean;
  'aria-pressed': boolean;
  'data-pressed': '' | undefined;
  'data-disabled': '' | undefined;
}

export interface UseToggleReturn {
  pressed: boolean;
  disabled: boolean;
  toggle(): void;
  activate(): void;
  deactivate(): void;
  attributes: ToggleAttributes;
}

export function useToggle(options: UseToggleOptions = {}): UseToggleReturn {
  const {
    pressed: pressedProp,
    defaultPressed = false,
    disabled = false,
    onPressedChange,
  } = options;
  const [field] = useState(() => (pressedProp === undefined ? new Field(defaultPressed) : null));
  const subscribe = useFieldSubscription(field);

  function read(): boolean {
    if (field && pressedProp === undefined) return field.get();
    if (!field && pressedProp !== undefined) return pressedProp;
    throw new Error(
      'useToggle cannot switch between controlled and uncontrolled modes while mounted',
    );
  }

  const pressed = useSyncExternalStore(subscribe, read, read);

  function request(next?: boolean): void {
    if (disabled) return;
    // A second action can run before React renders the first change.
    const current = read();
    const value = next ?? !current;
    if (value === current) return;
    field?.set(value);
    onPressedChange?.(value);
  }

  return {
    pressed,
    disabled,
    toggle: () => request(),
    activate: () => request(true),
    deactivate: () => request(false),
    attributes: {
      type: 'button',
      disabled,
      'aria-pressed': pressed,
      'data-pressed': pressed ? '' : undefined,
      'data-disabled': disabled ? '' : undefined,
    },
  };
}
