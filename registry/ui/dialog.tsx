'use client';

import './animations.css';

import {
  type DialogCloseProps,
  type DialogContentProps,
  type DialogProps,
  type DialogTriggerProps,
  Dialog as HeadlessDialog,
  DialogClose as HeadlessDialogClose,
  DialogContent as HeadlessDialogContent,
  DialogTrigger as HeadlessDialogTrigger,
} from '@kingne/ui-engine-react';

export const dialogButton = `inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border
  bg-background px-4 text-sm font-medium text-foreground enabled:cursor-pointer enabled:hover:bg-muted
  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
  disabled:cursor-not-allowed disabled:opacity-50`;
export const dialogContent = `m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto
  rounded-2xl border border-border bg-background p-5 text-foreground shadow-xl backdrop:bg-black/40
  sm:p-6 [&>h2]:mb-3 [&>h2]:text-lg [&>h2]:font-semibold`;

export function DialogTrigger({ className = '', ...props }: DialogTriggerProps) {
  return <HeadlessDialogTrigger {...props} className={`${dialogButton} ${className}`} />;
}

export function DialogClose({ className = '', ...props }: DialogCloseProps) {
  return <HeadlessDialogClose {...props} className={`${dialogButton} ${className}`} />;
}

export function DialogContent({ className = '', ...props }: DialogContentProps) {
  return (
    <HeadlessDialogContent
      data-ui-motion="panel-enter"
      {...props}
      className={`${dialogContent} ${className}`}
    />
  );
}

export function Dialog({
  className = '',
  triggerClassName = '',
  closeClassName = '',
  ...props
}: DialogProps) {
  return (
    <HeadlessDialog
      data-ui-motion="panel-enter"
      {...props}
      className={`${dialogContent} ${className}`}
      triggerClassName={`${dialogButton} ${triggerClassName}`}
      closeClassName={`${dialogButton} mt-5 w-full ${closeClassName}`}
    />
  );
}
