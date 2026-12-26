'use client';

import { Field } from '@kingne/ui-engine-core';
import { useId, useState, useSyncExternalStore } from 'react';
import { useFieldSubscription } from '../use-field';

export type UsePopoverOptions = { disabled?: boolean } & (
  | { open: boolean; defaultOpen?: never; onOpenChange: (next: boolean) => void }
  | { open?: never; defaultOpen?: boolean; onOpenChange?: (next: boolean) => void }
);

export function usePopover(options: UsePopoverOptions = {}) {
  const { open: controlled, defaultOpen = false, disabled = false, onOpenChange } = options;
  const id = useId();
  const [trigger, registerTrigger] = useState<HTMLButtonElement | null>(null);
  const [field] = useState(() => (controlled === undefined ? new Field(defaultOpen) : null));
  const subscribe = useFieldSubscription(field);

  function read() {
    if (field && controlled === undefined) return field.get();
    if (!field && controlled !== undefined) return controlled;
    throw new Error(
      'usePopover cannot switch between controlled and uncontrolled modes while mounted',
    );
  }

  const open = useSyncExternalStore(subscribe, read, read);

  function request(value?: boolean) {
    const current = read();
    const next = value ?? !current;
    if ((next && disabled) || next === current) return;
    field?.set(next);
    onOpenChange?.(next);
  }

  return {
    open,
    show: () => request(true),
    close: () => request(false),
    toggle: () => request(),
    trigger,
    registerTrigger,
    titleId: `${id}-title`,
    triggerAttributes: {
      type: 'button',
      disabled,
      'aria-haspopup': 'dialog',
      'aria-expanded': open,
      'aria-controls': id,
    } as const,
    contentAttributes: { id, role: 'dialog', tabIndex: -1 } as const,
  };
}

export type UsePopoverReturn = ReturnType<typeof usePopover>;
