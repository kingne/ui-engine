'use client';

import { type UseTextInputOptions, useTextValue } from '../text-input/use-text-input';

export type UseTextareaOptions = UseTextInputOptions;

export function useTextarea(options: UseTextareaOptions = {}) {
  return useTextValue(options, 'Textarea');
}

export type UseTextareaReturn = ReturnType<typeof useTextarea>;
