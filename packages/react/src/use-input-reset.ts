'use client';

import { type RefObject, useLayoutEffect } from 'react';

export function useInputReset(
  element: RefObject<HTMLInputElement | HTMLTextAreaElement | null>,
  form: string | undefined,
  resetValue: string | undefined,
  reset: () => void,
) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: Changing form reassigns node.form without remounting the input.
  useLayoutEffect(() => {
    const node = element.current;
    const owner = node?.form;
    if (resetValue === undefined || !node || !owner) return;
    const onReset = (event: Event) => {
      // React mirrors input values to defaultValue, except while a number input has focus.
      node.defaultValue = resetValue;
      queueMicrotask(() => {
        if (event.defaultPrevented || element.current !== node) return;
        // Native reset bypasses the input setter. Keep React's change tracker in sync.
        if (node.value === resetValue) node.value = resetValue;
        reset();
      });
    };
    owner.addEventListener('reset', onReset);
    return () => owner.removeEventListener('reset', onReset);
  }, [element, form, resetValue, reset]);
}
