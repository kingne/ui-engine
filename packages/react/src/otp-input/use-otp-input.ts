'use client';

import { type UseTextInputOptions, useTextInput } from '../text-input';

export type UseOtpInputOptions = UseTextInputOptions & { length?: number };

export function digits(text: string) {
  return text
    .replace(/[０-９]/g, (digit) => String(digit.charCodeAt(0) - 0xff10))
    .replace(/\D/g, '');
}

export function useOtpInput(options: UseOtpInputOptions = {}) {
  const { length = 6 } = options;
  if (!Number.isSafeInteger(length) || length < 1) {
    throw new RangeError('OtpInput length must be a positive integer');
  }

  function normalize(raw: string) {
    return digits(raw).slice(0, length);
  }

  const text = useTextInput(
    options.value === undefined
      ? { ...options, defaultValue: normalize(options.defaultValue ?? '') }
      : { ...options, value: normalize(options.value) },
  );
  const value = text.value.slice(0, length);
  const complete = !text.isComposing && value.length === length;

  return {
    ...text,
    value,
    length,
    complete,
    setValue: (raw: string) => text.setValue(normalize(raw)),
    // Leave the IME draft alone until the user confirms it.
    input: (raw: string, composing = false) =>
      text.input(composing || text.isComposing ? raw : normalize(raw), composing),
    endComposition: (raw?: string) =>
      text.endComposition(raw === undefined ? undefined : normalize(raw)),
    resetValue: text.resetValue.slice(0, length),
    attributes: {
      ...text.attributes,
      value: text.isComposing ? text.attributes.value : value,
      inputMode: 'numeric',
      autoComplete: 'one-time-code',
      maxLength: length,
      pattern: `[0-9]{${length}}`,
      'data-complete': complete ? '' : undefined,
    } as const,
  };
}

export type UseOtpInputReturn = ReturnType<typeof useOtpInput>;
