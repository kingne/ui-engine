'use client';

import { useId, useState } from 'react';
import { useControllableField } from '../use-field';

export type UsePopoverOptions = { disabled?: boolean } & (
  | { open: boolean; defaultOpen?: never; onOpenChange: (next: boolean) => void }
  | { open?: never; defaultOpen?: boolean; onOpenChange?: (next: boolean) => void }
);

export function usePopover(options: UsePopoverOptions = {}) {
  const { open: controlled, defaultOpen = false, disabled = false, onOpenChange } = options;
  const id = useId();
  const [trigger, registerTrigger] = useState<HTMLButtonElement | null>(null);
  const {
    value: open,
    read,
    local,
  } = useControllableField('usePopover', controlled, () => defaultOpen);

  function request(value?: boolean) {
    const current = read();
    const next = value ?? !current;
    if ((next && disabled) || next === current) return;
    local?.field.set(next);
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
