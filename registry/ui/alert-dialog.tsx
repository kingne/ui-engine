'use client';

import './animations.css';

import { type AlertDialogProps, AlertDialog as HeadlessAlertDialog } from '@kingne/ui-engine-react';
import { dialogButton, dialogContent } from './dialog';

export function AlertDialog({
  className = '',
  triggerClassName = '',
  cancelClassName = '',
  confirmClassName = '',
  ...props
}: AlertDialogProps) {
  return (
    <HeadlessAlertDialog
      data-ui-motion="panel-enter"
      {...props}
      className={`${dialogContent} text-sm leading-6 [&>[data-actions]]:mt-6 [&>[data-actions]]:flex [&>[data-actions]]:flex-wrap [&>[data-actions]]:justify-end [&>[data-actions]]:gap-3 ${className}`}
      triggerClassName={`${dialogButton} ${triggerClassName}`}
      cancelClassName={`${dialogButton} ${cancelClassName}`}
      confirmClassName={`inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground
      enabled:cursor-pointer enabled:hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50 ${confirmClassName}`}
    />
  );
}
