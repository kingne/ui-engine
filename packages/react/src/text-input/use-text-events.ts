'use client';

import { type ChangeEvent, type CompositionEvent, useRef } from 'react';
import type { UseTextInputReturn } from './use-text-input';

type TextActions = Pick<UseTextInputReturn, 'startComposition' | 'input' | 'endComposition'>;

export function useTextEvents<T extends HTMLInputElement | HTMLTextAreaElement>(
  text: TextActions,
  handlers: {
    onChange?: ((event: ChangeEvent<T>) => void) | undefined;
    onCompositionStart?: ((event: CompositionEvent<T>) => void) | undefined;
    onCompositionEnd?: ((event: CompositionEvent<T>) => void) | undefined;
  },
) {
  const lastComposition = useRef<string | null>(null);

  function onCompositionStart(event: CompositionEvent<T>) {
    lastComposition.current = null;
    handlers.onCompositionStart?.(event);
    if (!event.defaultPrevented) text.startComposition();
  }

  function onChange(event: ChangeEvent<T>) {
    const finished = lastComposition.current;
    lastComposition.current = null;
    handlers.onChange?.(event);
    if (event.defaultPrevented || event.nativeEvent.defaultPrevented) return;
    const { inputType, isComposing } = event.nativeEvent as InputEvent;
    const next = event.currentTarget.value;
    // Some IMEs replay the commit after compositionend, even if the parent declined it.
    if (
      next === finished &&
      (inputType === 'insertFromComposition' || inputType === 'insertCompositionText')
    ) {
      return;
    }
    text.input(next, isComposing);
  }

  function onCompositionEnd(event: CompositionEvent<T>) {
    handlers.onCompositionEnd?.(event);
    const next = event.currentTarget.value;
    lastComposition.current = next;
    text.endComposition(event.defaultPrevented ? undefined : next);
  }

  return { onCompositionStart, onChange, onCompositionEnd };
}
