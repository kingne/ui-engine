'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { UsePopoverReturn } from './use-popover';

export type PopoverCloseProps = Omit<ComponentPropsWithRef<'button'>, 'type' | 'popover'> & {
  popover: UsePopoverReturn;
};

export type PopoverTriggerProps = Omit<
  PopoverCloseProps,
  'disabled' | 'aria-haspopup' | 'aria-controls' | 'aria-expanded'
>;

export function PopoverTrigger({ popover, ref, onClick, ...button }: PopoverTriggerProps) {
  const element = useRef<HTMLButtonElement>(null);
  const { registerTrigger } = popover;
  useImperativeHandle<HTMLButtonElement | null, HTMLButtonElement | null>(
    ref,
    () => element.current,
    [],
  );
  useLayoutEffect(() => {
    registerTrigger(element.current);
    return () => registerTrigger(null);
  }, [registerTrigger]);

  return (
    <button
      {...button}
      {...popover.triggerAttributes}
      ref={element}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) popover.toggle();
      }}
    />
  );
}

export function PopoverClose({ popover, onClick, ...button }: PopoverCloseProps) {
  return (
    <button
      {...button}
      type="button"
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) popover.close();
      }}
    />
  );
}
