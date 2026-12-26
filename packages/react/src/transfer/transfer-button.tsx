'use client';

import { useLayoutEffect, useRef } from 'react';
import { Button, type ButtonProps } from '../button';
import type { TransferSide, UseTransferReturn } from './use-transfer';

export type TransferButtonProps = Omit<ButtonProps, 'disabled' | 'type' | 'loading'> & {
  transfer: UseTransferReturn;
  to: TransferSide;
  'data-ui-motion'?: string | undefined;
};

export function TransferButton({
  transfer,
  to,
  children,
  onClick,
  onBlur,
  ...props
}: TransferButtonProps) {
  const from = to === 'target' ? transfer.source : transfer.target;
  const activated = useRef<HTMLButtonElement | null>(null);

  // Native buttons lose focus when the last checked item is moved.
  useLayoutEffect(() => {
    const button = activated.current;
    if (!button || from.canMove) return;
    activated.current = null;
    const doc = button.ownerDocument;
    if (doc.activeElement === button || doc.activeElement === doc.body) {
      from.searchRef.current?.focus();
    }
  }, [from.canMove, from.searchRef]);

  return (
    <Button
      {...props}
      type="button"
      data-to={to}
      disabled={!from.canMove}
      onBlur={(event) => {
        onBlur?.(event);
        if (!event.currentTarget.disabled || event.relatedTarget) activated.current = null;
      }}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const node = event.currentTarget;
        activated.current = node.ownerDocument.activeElement === node ? node : null;
        transfer.move(to);
      }}
    >
      {children ??
        (to === 'target' ? (
          <>
            移入 <span aria-hidden="true">→</span>
          </>
        ) : (
          <>
            <span aria-hidden="true">←</span> 移出
          </>
        ))}
    </Button>
  );
}
