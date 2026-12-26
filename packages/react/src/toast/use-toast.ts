'use client';

import { useCallback, useRef } from 'react';
import { useField, useFieldState } from '../use-field';

export interface ToastMessage {
  readonly id: number;
  readonly message: string;
  readonly duration: number;
}

export function useToast() {
  const messages = useFieldState<readonly ToastMessage[]>([]);
  const items = useField(messages);
  const sequence = useRef(0);

  function show(message: string, duration = 5000) {
    if (!Number.isFinite(duration) || duration < 0 || duration > 2147483647)
      throw new RangeError('Invalid toast duration');
    const id = ++sequence.current;
    messages.update((current) => [...current, { id, message, duration }]);
    return id;
  }

  // A new message must not restart the timers of existing messages.
  const dismiss = useCallback(
    (id: number) => {
      const current = messages.get();
      const next = current.filter((item) => item.id !== id);
      if (next.length !== current.length) messages.set(next);
    },
    [messages],
  );

  function clear() {
    if (messages.get().length) messages.set([]);
  }
  return { items, show, dismiss, clear };
}

export type UseToastReturn = ReturnType<typeof useToast>;
