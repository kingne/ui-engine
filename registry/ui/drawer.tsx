'use client';

import './animations.css';

import { Dialog, DialogContent, type DialogContentProps, type DialogProps } from '@kingne/ui-engine-react';
import { dialogButton } from './dialog';

type Placement = { side?: 'left' | 'right' | 'top' | 'bottom'; 'data-ui-motion'?: string };
export type DrawerProps = DialogProps & Placement;
export type DrawerContentProps = DialogContentProps & Placement;

const content = `fixed m-0 max-h-dvh max-w-full overflow-y-auto overscroll-contain border-border bg-background p-6
  text-foreground shadow-xl backdrop:bg-black/40 [&>h2]:mb-4 [&>h2]:text-lg [&>h2]:font-semibold`;
const sides = {
  left: 'inset-y-0 right-auto left-0 h-dvh w-96 border-r',
  right: 'inset-y-0 right-0 left-auto h-dvh w-96 border-l',
  top: 'inset-x-0 top-0 bottom-auto w-full rounded-b-2xl border-b',
  bottom: 'inset-x-0 top-auto bottom-0 w-full rounded-t-2xl border-t',
};
// The native dialog provides top-layer placement, keyboard dismissal and focus restoration.
export function DrawerContent({ side = 'right', className = '', ...props }: DrawerContentProps) {
  return (
    <DialogContent
      data-ui-motion="drawer"
      {...props}
      data-side={side}
      className={`${content} ${sides[side]} ${className}`}
    />
  );
}
export function Drawer({
  side = 'right',
  className = '',
  triggerClassName = '',
  closeClassName = '',
  ...props
}: DrawerProps) {
  return (
    <Dialog
      data-ui-motion="drawer"
      {...props}
      data-side={side}
      className={`${content} ${sides[side]} ${className}`}
      triggerClassName={`${dialogButton} ${triggerClassName}`}
      closeClassName={`${dialogButton} mt-6 w-full ${closeClassName}`}
    />
  );
}
