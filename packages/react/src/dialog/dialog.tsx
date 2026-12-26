'use client';

import type { ReactNode } from 'react';
import { DialogClose, DialogTrigger } from './dialog-buttons';
import { DialogContent, type DialogContentProps } from './dialog-content';
import { type UseDialogOptions, useDialog } from './use-dialog';

export type DialogProps = UseDialogOptions &
  Omit<DialogContentProps, 'dialog' | 'role' | 'aria-label' | 'aria-labelledby' | 'title'> & {
    trigger: ReactNode;
    title: ReactNode;
    closeLabel?: ReactNode;
    disabled?: boolean;
    triggerClassName?: string;
    closeClassName?: string;
  };

export function Dialog(props: DialogProps) {
  const dialog = useDialog(props);
  const {
    open,
    defaultOpen,
    onOpenChange,
    title,
    trigger,
    closeLabel = '关闭',
    disabled,
    triggerClassName,
    closeClassName,
    children,
    ...content
  } = props;
  return (
    <>
      <DialogTrigger dialog={dialog} disabled={disabled} className={triggerClassName}>
        {trigger}
      </DialogTrigger>
      <DialogContent {...content} dialog={dialog} aria-labelledby={dialog.titleId}>
        <h2 id={dialog.titleId}>{title}</h2>
        {children}
        <DialogClose dialog={dialog} className={closeClassName}>
          {closeLabel}
        </DialogClose>
      </DialogContent>
    </>
  );
}
