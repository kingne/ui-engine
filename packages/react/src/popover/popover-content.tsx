'use client';

import { type PopoverPosition, trackPopover } from '@kingne/ui-engine-dom';
import { type ComponentPropsWithRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { useDismiss } from '../use-dismiss';
import type { UsePopoverReturn } from './use-popover';

export type PopoverContentProps = PopoverPosition &
  Omit<
    ComponentPropsWithRef<'div'>,
    'popover' | 'id' | 'hidden' | 'role' | 'tabIndex' | 'aria-modal'
  > & { popover: UsePopoverReturn } & ({ 'aria-label': string } | { 'aria-labelledby': string });

export function PopoverContent({
  popover,
  ref,
  side = 'bottom',
  align = 'center',
  offset = 8,
  style,
  ...props
}: PopoverContentProps) {
  const element = useRef<HTMLDivElement>(null);
  const trigger = popover.open ? popover.trigger : null;
  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(ref, () => element.current, []);

  // The trigger and portaled content can be committed in either order.
  useLayoutEffect(() => {
    const panel = element.current;
    if (!panel || !trigger) return;
    panel.hidden = false;
    return trackPopover(trigger, panel, { side, align, offset });
  }, [trigger, side, align, offset]);

  // Restore focus after React has committed the change, before hiding the panel.
  // Changing alignment alone must not move focus out of an input being edited.
  useLayoutEffect(() => {
    const panel = element.current;
    if (!panel) return;
    if (trigger) {
      panel.focus({ preventScroll: true });
    } else {
      const root = panel.getRootNode() as Document | ShadowRoot;
      if (panel.contains(root.activeElement)) popover.trigger?.focus({ preventScroll: true });
      panel.hidden = true;
    }
  }, [trigger, popover.trigger]);

  useDismiss(trigger, element, popover.close);

  return (
    <div
      {...props}
      {...popover.contentAttributes}
      ref={element}
      hidden
      style={{ ...style, position: 'fixed' }}
    />
  );
}
