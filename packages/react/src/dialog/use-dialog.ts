'use client';

import { useId } from 'react';
import { useControllableField } from '../use-field';

export type UseDialogOptions =
  | { open: boolean; defaultOpen?: never; onOpenChange: (next: boolean) => void }
  | { open?: never; defaultOpen?: boolean; onOpenChange?: (next: boolean) => void };

export function useDialog(options: UseDialogOptions = {}) {
  const { open: controlled, defaultOpen = false, onOpenChange } = options;
  const id = useId();
  const {
    value: open,
    read,
    local,
  } = useControllableField('useDialog', controlled, () => defaultOpen);

  function request(next: boolean) {
    if (next === read()) return;
    local?.field.set(next);
    onOpenChange?.(next);
  }

  return {
    open,
    show: () => request(true),
    close: () => request(false),
    titleId: `${id}-title`,
    triggerAttributes: {
      type: 'button',
      'aria-haspopup': 'dialog',
      'aria-controls': id,
      'aria-expanded': open,
    } as const,
    contentAttributes: { id, 'aria-modal': true } as const,
  };
}

export type UseDialogReturn = ReturnType<typeof useDialog>;
