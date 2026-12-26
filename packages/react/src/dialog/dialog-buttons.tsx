'use client';

import type { ComponentPropsWithRef } from 'react';
import type { UseDialogReturn } from './use-dialog';

export type DialogCloseProps = Omit<ComponentPropsWithRef<'button'>, 'type'> & {
  dialog: UseDialogReturn;
};

export type DialogTriggerProps = Omit<
  DialogCloseProps,
  'aria-haspopup' | 'aria-controls' | 'aria-expanded'
>;

export function DialogTrigger({ dialog, onClick, ...button }: DialogTriggerProps) {
  return (
    <button
      {...button}
      {...dialog.triggerAttributes}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) dialog.show();
      }}
    />
  );
}

export function DialogClose({ dialog, onClick, ...button }: DialogCloseProps) {
  return (
    <button
      {...button}
      type="button"
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) dialog.close();
      }}
    />
  );
}
