'use client';

import { type RefObject, useLayoutEffect } from 'react';

export function useFieldsetReset(
  element: RefObject<HTMLFieldSetElement | null>,
  reset: () => void,
) {
  // Wait for cancellation and native form reset before updating the group.
  useLayoutEffect(() => {
    const node = element.current;
    const form = node?.form;
    if (!form) return;
    const onReset = (event: Event) => {
      queueMicrotask(() => {
        if (!event.defaultPrevented && element.current === node) reset();
      });
    };
    form.addEventListener('reset', onReset);
    return () => form.removeEventListener('reset', onReset);
  });
}
