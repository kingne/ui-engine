'use client';

import './animations.css';

import {
  Toast as HeadlessToast,
  ToastItem as HeadlessToastItem,
  type ToastItemProps,
  type ToastProps,
} from '@kingne/ui-engine-react';

const item = `pointer-events-auto flex items-center justify-between gap-3 rounded-xl border border-border bg-background
  px-4 py-3 text-sm text-foreground shadow-lg [overflow-wrap:anywhere]
  [&>button]:size-7 [&>button]:shrink-0 [&>button]:cursor-pointer [&>button]:rounded-md [&>button]:text-lg
  [&>button]:text-muted-foreground [&>button:hover]:bg-muted [&>button:focus-visible]:outline-primary`;
export function ToastItem({ className = '', ...props }: ToastItemProps) {
  return (
    <HeadlessToastItem data-ui-motion="panel-enter" {...props} className={`${item} ${className}`} />
  );
}
export function Toast({ className = '', itemClassName = '', ...props }: ToastProps) {
  return (
    <HeadlessToast
      data-ui-motion="panel-enter"
      {...props}
      className={`pointer-events-none fixed right-4 bottom-4 z-50
    flex max-h-[calc(100dvh-2rem)] w-80 max-w-[calc(100vw-2rem)] flex-col gap-2 overflow-y-auto ${className}`}
      itemClassName={`${item} ${itemClassName}`}
    />
  );
}
