'use client';

import { Field } from '@kingne/ui-engine-core';
import { useId, useState, useSyncExternalStore } from 'react';
import { useFieldSubscription } from '../use-field';

export type UseDialogOptions =
  | { open: boolean; defaultOpen?: never; onOpenChange: (next: boolean) => void }
  | { open?: never; defaultOpen?: boolean; onOpenChange?: (next: boolean) => void };

export function useDialog(options: UseDialogOptions = {}) {
  const { open: controlled, defaultOpen = false, onOpenChange } = options;
  const id = useId();
  const [field] = useState(() => (controlled === undefined ? new Field(defaultOpen) : null));
  const subscribe = useFieldSubscription(field);

  function read() {
    if (field && controlled === undefined) return field.get();
    if (!field && controlled !== undefined) return controlled;
    throw new Error(
      'useDialog cannot switch between controlled and uncontrolled modes while mounted',
    );
  }

  const open = useSyncExternalStore(subscribe, read, read);

  function request(next: boolean) {
    if (next === read()) return;
    field?.set(next);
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
