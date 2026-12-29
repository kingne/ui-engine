'use client';

import { useControllableField } from '../use-field';

export type UseSwitchOptions = { disabled?: boolean } & (
  | { checked: boolean; defaultChecked?: never; onCheckedChange: (next: boolean) => void }
  | { checked?: never; defaultChecked?: boolean; onCheckedChange?: (next: boolean) => void }
);

export interface SwitchAttributes {
  type: 'checkbox';
  role: 'switch';
  checked: boolean;
  disabled: boolean;
  'data-checked': '' | undefined;
  'data-disabled': '' | undefined;
}

export interface UseSwitchReturn {
  checked: boolean;
  disabled: boolean;
  toggle(): void;
  check(): void;
  uncheck(): void;
  reset(): void;
  attributes: SwitchAttributes;
}

export function useSwitch(options: UseSwitchOptions = {}): UseSwitchReturn {
  const {
    checked: controlled,
    defaultChecked = false,
    disabled = false,
    onCheckedChange,
  } = options;
  const {
    value: checked,
    read,
    local,
  } = useControllableField('useSwitch', controlled, () => defaultChecked);

  function request(next?: boolean) {
    if (disabled) return;
    const current = read();
    const value = next ?? !current;
    if (value === current) return;
    local?.field.set(value);
    onCheckedChange?.(value);
  }

  return {
    checked,
    disabled,
    toggle: () => request(),
    check: () => request(true),
    uncheck: () => request(false),
    reset() {
      // Native form reset restores even disabled inputs without a change event.
      if (local) local.field.set(local.initial);
    },
    attributes: {
      type: 'checkbox',
      role: 'switch',
      checked,
      disabled,
      'data-checked': checked ? '' : undefined,
      'data-disabled': disabled ? '' : undefined,
    },
  };
}
