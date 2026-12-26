'use client';

import { type PositionOptions, trackPosition } from '@kingne/ui-engine-dom';
import { type ComponentPropsWithRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { UseTooltipReturn } from './use-tooltip';

export type TooltipContentProps = PositionOptions &
  Omit<ComponentPropsWithRef<'div'>, 'id' | 'hidden' | 'role' | 'tabIndex'> & {
    tooltip: UseTooltipReturn;
  };

export function TooltipContent({
  tooltip,
  ref,
  side = 'top',
  align = 'center',
  offset = 8,
  style,
  onPointerEnter,
  onPointerLeave,
  ...content
}: TooltipContentProps) {
  const element = useRef<HTMLDivElement>(null);
  const trigger = tooltip.open ? tooltip.trigger : null;
  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(ref, () => element.current, []);
  useLayoutEffect(() => {
    if (!trigger || !element.current) return;
    return trackPosition(trigger, element.current, { side, align, offset });
  }, [trigger, side, align, offset]);

  return (
    <div
      {...content}
      {...tooltip.contentAttributes}
      ref={element}
      hidden={!trigger}
      style={{ ...style, position: 'fixed' }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (!event.defaultPrevented && event.pointerType !== 'touch') tooltip.enter();
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        if (!event.defaultPrevented && event.pointerType !== 'touch') tooltip.leave();
      }}
    />
  );
}
