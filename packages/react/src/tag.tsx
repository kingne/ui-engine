'use client';

import type { ComponentPropsWithRef, MouseEventHandler } from 'react';

export type TagProps = Omit<ComponentPropsWithRef<'span'>, 'onClose'> & {
  onClose?: MouseEventHandler<HTMLButtonElement>;
  closeLabel?: string;
  closeClassName?: string;
};

// Removal is the owner's decision. A rejected request leaves the tag intact.
export function Tag({ children, onClose, closeLabel, closeClassName, ...props }: TagProps) {
  const label = typeof children === 'string' ? `移除${children}` : '移除标签';
  return (
    <span {...props}>
      {children}
      {onClose && (
        <button
          type="button"
          aria-label={closeLabel ?? label}
          className={closeClassName}
          onClick={onClose}
        >
          <span aria-hidden="true">×</span>
        </button>
      )}
    </span>
  );
}
