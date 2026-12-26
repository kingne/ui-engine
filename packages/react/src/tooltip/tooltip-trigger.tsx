'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { UseTooltipReturn } from './use-tooltip';

export type TooltipTriggerProps = Omit<
  ComponentPropsWithRef<'button'>,
  'type' | 'disabled' | 'aria-describedby'
> & { tooltip: UseTooltipReturn };

export function TooltipTrigger({
  tooltip,
  ref,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...button
}: TooltipTriggerProps) {
  const element = useRef<HTMLButtonElement>(null);
  const { registerTrigger } = tooltip;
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
      {...tooltip.triggerAttributes}
      ref={element}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (!event.defaultPrevented && event.pointerType !== 'touch') tooltip.enter();
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        if (!event.defaultPrevented && event.pointerType !== 'touch') tooltip.leave();
      }}
      onFocus={(event) => {
        onFocus?.(event);
        if (!event.defaultPrevented && event.currentTarget.matches(':focus-visible'))
          tooltip.focus();
      }}
      onBlur={(event) => {
        onBlur?.(event);
        if (!event.defaultPrevented) tooltip.blur();
      }}
    />
  );
}
