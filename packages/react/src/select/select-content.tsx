'use client';

import { type PositionOptions, trackPosition } from '@kingne/ui-engine-dom';
import { type ComponentPropsWithRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { useDismiss } from '../use-dismiss';
import type { UseSelectReturn } from './use-select';

export type SelectContentProps = PositionOptions &
  Omit<
    ComponentPropsWithRef<'div'>,
    keyof UseSelectReturn['contentAttributes'] | 'hidden' | 'tabIndex'
  > & { select: UseSelectReturn; [key: `data-${string}`]: string | number | boolean | undefined };

export function SelectContent(props: SelectContentProps) {
  return <ListboxContent {...props} />;
}

type ListboxContentProps = Omit<SelectContentProps, 'select'> & {
  select: Pick<UseSelectReturn, 'open' | 'close' | 'contentAttributes'> & {
    trigger: HTMLElement | null;
  };
};

export function ListboxContent({
  select,
  ref,
  side = 'bottom',
  align = 'start',
  offset = 8,
  style,
  ...content
}: ListboxContentProps) {
  const element = useRef<HTMLDivElement>(null);
  const trigger = select.open ? select.trigger : null;
  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(ref, () => element.current, []);

  useLayoutEffect(() => {
    if (!trigger || !element.current) return;
    return trackPosition(trigger, element.current, { side, align, offset });
  }, [trigger, side, align, offset]);

  useDismiss(trigger, element, select.close);

  return (
    <div
      {...content}
      {...select.contentAttributes}
      ref={element}
      hidden={!trigger}
      style={{ ...style, position: 'fixed' }}
    />
  );
}
