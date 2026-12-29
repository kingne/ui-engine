'use client';

import { useControllableField } from '../use-field';

export type CheckboxState = boolean | 'indeterminate';

export type UseCheckboxOptions = { disabled?: boolean } & (
  | {
      checked: CheckboxState;
      defaultChecked?: never;
      onCheckedChange: (next: CheckboxState) => void;
    }
  | {
      checked?: never;
      defaultChecked?: CheckboxState;
      onCheckedChange?: (next: CheckboxState) => void;
    }
);

export function useCheckbox(options: UseCheckboxOptions = {}) {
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
  } = useControllableField<CheckboxState>('useCheckbox', controlled, () => defaultChecked);

  const indeterminate = checked === 'indeterminate';

  function request(next?: CheckboxState) {
    if (disabled) return;
    const current = read();
    const value = next === undefined ? current !== true : next;
    if (value === current) return;
    local?.field.set(value);
    onCheckedChange?.(value);
  }

  return {
    checked,
    indeterminate,
    disabled,
    toggle: () => request(),
    check: () => request(true),
    uncheck: () => request(false),
    setIndeterminate: () => request('indeterminate'),
    reset() {
      if (local) local.field.set(local.initial);
    },
    attributes: {
      type: 'checkbox',
      checked: checked === true,
      disabled,
      'data-checked': checked === true ? '' : undefined,
      'data-indeterminate': indeterminate ? '' : undefined,
      'data-disabled': disabled ? '' : undefined,
    } as const,
  };
}

export type UseCheckboxReturn = ReturnType<typeof useCheckbox>;
export type CheckboxAttributes = UseCheckboxReturn['attributes'];
