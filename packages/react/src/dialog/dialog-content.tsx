'use client';

import {
  type ComponentPropsWithRef,
  useImperativeHandle,
  useLayoutEffect,
  useReducer,
  useRef,
} from 'react';
import type { UseDialogReturn } from './use-dialog';

export type DialogContentProps = Omit<
  ComponentPropsWithRef<'dialog'>,
  'id' | 'role' | 'open' | 'aria-modal' | 'tabIndex'
> & { dialog: UseDialogReturn; role?: 'dialog' | 'alertdialog' } & (
    | { 'aria-label': string }
    | { 'aria-labelledby': string }
  );

export function DialogContent({ dialog, ref, onCancel, onClose, ...props }: DialogContentProps) {
  const element = useRef<HTMLDialogElement>(null);
  const [, reconcile] = useReducer((revision: number) => revision + 1, 0);
  useImperativeHandle<HTMLDialogElement | null, HTMLDialogElement | null>(
    ref,
    () => element.current,
    [],
  );

  // The native open attribute alone would create a non-modal dialog during SSR.
  useLayoutEffect(() => {
    const node = element.current;
    if (!node || node.open === dialog.open) return;
    if (dialog.open) node.showModal();
    else node.close();
  });

  useLayoutEffect(() => {
    const node = element.current;
    return () => {
      if (node?.open) node.close();
    };
  }, []);

  return (
    <dialog
      {...props}
      {...dialog.contentAttributes}
      ref={element}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        onCancel?.(event);
        if (event.defaultPrevented) return;
        // Escape requests a change. Only a committed change should close the modal.
        event.preventDefault();
        dialog.close();
      }}
      onClose={(event) => {
        const node = event.currentTarget;
        // Ignore nested dialogs and late close events from a previous opening.
        if (event.target !== node || node.open) return;
        onClose?.(event);
        // A native close (e.g. method="dialog") can bypass the buttons.
        // Reconcile even when a controlled parent refuses the request.
        if (!dialog.open) return;
        dialog.close();
        reconcile();
      }}
    />
  );
}
