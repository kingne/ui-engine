'use client';

import type { RefObject } from 'react';
import type { UseTextInputReturn } from './use-text-input';

export interface ClearOptions {
  clearable?: boolean;
  clearLabel?: string;
  clearClassName?: string;
}

export function TextClearButton({
  text,
  element,
  label = '清空',
  className,
}: {
  text: Pick<UseTextInputReturn, 'value' | 'disabled' | 'readOnly' | 'isComposing' | 'clear'>;
  element: RefObject<HTMLInputElement | HTMLTextAreaElement | null>;
  label: string | undefined;
  className: string | undefined;
}) {
  return (
    <button
      type="button"
      className={className}
      disabled={text.disabled || text.readOnly || text.isComposing || !text.value}
      onClick={() => {
        text.clear();
        element.current?.focus();
      }}
    >
      {label}
    </button>
  );
}
