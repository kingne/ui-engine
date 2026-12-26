'use client';

import { useId, useRef } from 'react';
import { useToggle } from '../toggle';

export type UseCollapsibleOptions = { disabled?: boolean } & (
  | { open: boolean; defaultOpen?: never; onOpenChange: (next: boolean) => void }
  | { open?: never; defaultOpen?: boolean; onOpenChange?: (next: boolean) => void }
);

export function useCollapsible(options: UseCollapsibleOptions = {}) {
  const { disabled = false } = options;
  const state = useToggle(
    options.open === undefined
      ? {
          disabled,
          defaultPressed: options.defaultOpen ?? false,
          onPressedChange: (next) => options.onOpenChange?.(next),
        }
      : { disabled, pressed: options.open, onPressedChange: options.onOpenChange },
  );
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  return {
    open: state.pressed,
    disabled,
    toggle: state.toggle,
    show: state.activate,
    close: state.deactivate,
    triggerRef,
    triggerAttributes: {
      id: `${id}-trigger`,
      type: 'button',
      disabled,
      'aria-expanded': state.pressed,
      'aria-controls': id,
    } as const,
    contentAttributes: {
      id,
      role: 'region',
      'aria-labelledby': `${id}-trigger`,
      hidden: !state.pressed,
    } as const,
  };
}
export type UseCollapsibleReturn = ReturnType<typeof useCollapsible>;
