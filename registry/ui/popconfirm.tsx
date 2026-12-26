'use client';

import './animations.css';

import { Popconfirm as HeadlessPopconfirm, type PopconfirmProps } from '@kingne/ui-engine-react';
import { dialogButton } from './dialog';

const action =
  'inline-flex min-h-8 items-center justify-center rounded-md px-3 text-sm font-medium enabled:cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

export function Popconfirm({
  className = '',
  triggerClassName = '',
  confirmClassName = '',
  cancelClassName = '',
  ...props
}: PopconfirmProps) {
  return (
    <HeadlessPopconfirm
      data-ui-motion="panel-enter"
      {...props}
      className={`z-20 w-72 max-w-[calc(100vw-1rem)] max-h-[calc(100dvh-1rem)] overflow-y-auto rounded-xl border border-border bg-background p-4 text-sm leading-6 text-foreground shadow-lg focus-visible:outline-2 focus-visible:outline-primary [&>h2]:mb-1 [&>h2]:font-semibold [&>[data-actions]]:mt-4 [&>[data-actions]]:flex [&>[data-actions]]:flex-wrap [&>[data-actions]]:justify-end [&>[data-actions]]:gap-2 ${className}`}
      triggerClassName={`${dialogButton} ${triggerClassName}`}
      cancelClassName={`${action} border border-border enabled:hover:bg-muted ${cancelClassName}`}
      confirmClassName={`${action} bg-primary text-primary-foreground enabled:hover:bg-primary/90 ${confirmClassName}`}
    />
  );
}
