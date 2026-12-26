'use client';

import { useCallback, useId, useLayoutEffect, useRef } from 'react';
import { type UseTextInputOptions, useTextValue } from '../text-input/use-text-input';
import { useField, useFieldState } from '../use-field';

export type UsePasswordInputOptions = UseTextInputOptions & { id?: string };

export function usePasswordInput(options: UsePasswordInputOptions = {}) {
  const text = useTextValue(options, 'PasswordInput');
  const generatedId = useId();
  const id = options.id ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);
  const visibility = useFieldState(false);
  const visible = useField(visibility);
  const toggleDisabled = text.disabled || text.isComposing;

  // Mask before paint and require a fresh reveal after re-enabling the field.
  useLayoutEffect(() => {
    if (text.disabled) visibility.set(false);
  }, [text.disabled, visibility]);

  function toggleVisibility() {
    if (!toggleDisabled) visibility.update((current) => !current);
  }

  const resetText = text.reset;
  const reset = useCallback(() => {
    visibility.set(false);
    resetText();
  }, [visibility, resetText]);

  return {
    ...text,
    inputRef,
    visible,
    toggleVisibility,
    reset,
    attributes: {
      ...text.attributes,
      id,
      type: visible ? 'text' : 'password',
      spellCheck: false,
      autoCapitalize: 'none',
      autoCorrect: 'off',
    } as const,
    toggleAttributes: {
      type: 'button',
      disabled: toggleDisabled,
      'aria-controls': id,
    } as const,
  };
}

export type UsePasswordInputReturn = ReturnType<typeof usePasswordInput>;
