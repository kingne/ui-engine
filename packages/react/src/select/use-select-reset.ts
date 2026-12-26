'use client';

import { type RefObject, useLayoutEffect } from 'react';

export function useSelectReset(
  element: RefObject<HTMLInputElement | HTMLButtonElement | null>,
  reset: () => void,
) {
  useLayoutEffect(() => {
    const node = element.current;
    const owner = node?.form;
    if (!owner) return;
    const onReset = (event: Event) => {
      // Check cancellation after the form's own reset handlers have run.
      queueMicrotask(() => {
        if (!event.defaultPrevented && element.current === node) reset();
      });
    };
    owner.addEventListener('reset', onReset);
    return () => owner.removeEventListener('reset', onReset);
  }, [element, reset]);
}
