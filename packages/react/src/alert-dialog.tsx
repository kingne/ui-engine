'use client';

import type { MouseEventHandler, ReactNode } from 'react';
import {
  DialogClose,
  DialogContent,
  type DialogContentProps,
  DialogTrigger,
  type UseDialogOptions,
  useDialog,
} from './dialog';

export type AlertDialogProps = UseDialogOptions &
  Omit<
    DialogContentProps,
    'dialog' | 'role' | 'title' | 'children' | 'aria-label' | 'aria-labelledby' | 'aria-describedby'
  > & {
    title: ReactNode;
    trigger: ReactNode;
    triggerClassName?: string;
    disabled?: boolean;
    description: ReactNode;
    onConfirm: MouseEventHandler<HTMLButtonElement>;
    confirmLabel?: ReactNode;
    cancelLabel?: ReactNode;
    confirmDisabled?: boolean;
    cancelClassName?: string;
    confirmClassName?: string;
  };

export function AlertDialog(props: AlertDialogProps) {
  const dialog = useDialog(props);
  const {
    open,
    defaultOpen,
    onOpenChange,
    title,
    description,
    trigger,
    disabled,
    onConfirm,
    confirmLabel = '确认',
    cancelLabel = '取消',
    confirmDisabled,
    triggerClassName,
    cancelClassName,
    confirmClassName,
    ...content
  } = props;
  const descriptionId = `${dialog.contentAttributes.id}-description`;
  return (
    <>
      <DialogTrigger dialog={dialog} disabled={disabled} className={triggerClassName}>
        {trigger}
      </DialogTrigger>
      <DialogContent
        {...content}
        dialog={dialog}
        role="alertdialog"
        aria-labelledby={dialog.titleId}
        aria-describedby={descriptionId}
      >
        <h2 id={dialog.titleId}>{title}</h2>
        <div id={descriptionId}>{description}</div>
        <div data-actions="">
          <DialogClose dialog={dialog} className={cancelClassName}>
            {cancelLabel}
          </DialogClose>
          <DialogClose
            dialog={dialog}
            className={confirmClassName}
            disabled={confirmDisabled}
            onClick={onConfirm}
          >
            {confirmLabel}
          </DialogClose>
        </div>
      </DialogContent>
    </>
  );
}
