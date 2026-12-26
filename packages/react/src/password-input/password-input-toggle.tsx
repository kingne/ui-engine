'use client';

import type { ComponentPropsWithRef } from 'react';
import type { UsePasswordInputReturn } from './use-password-input';

export type PasswordInputToggleProps = Omit<
  ComponentPropsWithRef<'button'>,
  keyof UsePasswordInputReturn['toggleAttributes']
> & { password: UsePasswordInputReturn };

export function PasswordInputToggle({
  password,
  onMouseDown,
  onClick,
  children,
  ...button
}: PasswordInputToggleProps) {
  return (
    <button
      {...button}
      {...password.toggleAttributes}
      onMouseDown={(event) => {
        onMouseDown?.(event);
        // Keep the current selection when toggling with the mouse. Keyboard focus stays on the button.
        const input = password.inputRef.current;
        if (event.button === 0 && input && input.ownerDocument.activeElement === input) {
          event.preventDefault();
        }
      }}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) password.toggleVisibility();
      }}
    >
      {children ?? (password.visible ? '隐藏密码' : '显示密码')}
    </button>
  );
}
