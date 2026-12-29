'use client';

import { useCallback, useLayoutEffect } from 'react';
import { useControllableField, useField, useFieldState } from '../use-field';

export type UseTextInputOptions = {
  disabled?: boolean;
  readOnly?: boolean;
} & (
  | { value: string; defaultValue?: never; onValueChange: (next: string) => void }
  | { value?: never; defaultValue?: string; onValueChange?: (next: string) => void }
);

export function useTextValue(
  options: UseTextInputOptions,
  control: 'TextInput' | 'Textarea' | 'PasswordInput',
) {
  // The textarea DOM value uses LF even for pasted or server-provided CRLF text.
  function normalize(text: string) {
    return control === 'Textarea' ? text.replace(/\r\n?/g, '\n') : text;
  }

  const {
    value: controlled,
    defaultValue = '',
    disabled = false,
    readOnly = false,
    onValueChange,
  } = options;
  const { value, read, local } = useControllableField(
    `use${control}`,
    controlled === undefined ? undefined : normalize(controlled),
    () => normalize(defaultValue),
  );

  // null means idle. An empty string is a valid composition in progress.
  const draft = useFieldState<string | null>(null);
  const composingText = useField(draft);
  const locked = disabled || readOnly;

  useLayoutEffect(() => {
    // A disabled or read-only input can lose its composition without a final event.
    if (locked) draft.set(null);
  }, [locked, draft]);

  function setValue(raw: string) {
    if (locked) return;
    draft.set(null);
    const next = normalize(raw);
    if (next === read()) return;
    local?.field.set(next);
    onValueChange?.(next);
  }

  function startComposition() {
    if (!locked) draft.set(read());
  }

  function input(next: string, isComposing = false) {
    if (locked) return;
    if (isComposing || draft.get() !== null) draft.set(normalize(next));
    else setValue(next);
  }

  function endComposition(next?: string) {
    if (draft.get() === null) return;
    if (next === undefined) draft.set(null);
    else setValue(next);
  }

  const reset = useCallback(() => {
    draft.set(null);
    if (local) local.field.set(local.initial);
  }, [draft, local]);

  const isComposing = !locked && composingText !== null;
  return {
    value,
    disabled,
    readOnly,
    isComposing,
    setValue,
    input,
    startComposition,
    endComposition,
    clear: () => setValue(''),
    reset,
    resetValue: local ? local.initial : value,
    attributes: {
      value: isComposing ? composingText : value,
      disabled,
      readOnly,
      'data-composing': isComposing ? '' : undefined,
      'data-disabled': disabled ? '' : undefined,
      'data-readonly': readOnly ? '' : undefined,
    } as const,
  };
}

export function useTextInput(options: UseTextInputOptions = {}) {
  const text = useTextValue(options, 'TextInput');
  return { ...text, attributes: { type: 'text', ...text.attributes } as const };
}

export type UseTextInputReturn = ReturnType<typeof useTextInput>;
