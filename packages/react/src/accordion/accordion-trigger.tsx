'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { UseAccordionReturn } from './use-accordion';

export type AccordionTriggerProps = Omit<
  ComponentPropsWithRef<'button'>,
  'id' | 'role' | 'type' | 'disabled' | 'tabIndex' | 'aria-expanded' | 'aria-controls' | 'value'
> & { accordion: UseAccordionReturn; value: string };

export function AccordionTrigger({
  accordion,
  value,
  ref,
  onClick,
  onKeyDown,
  ...button
}: AccordionTriggerProps) {
  const element = useRef<HTMLButtonElement>(null);
  const { registerTrigger } = accordion;
  useImperativeHandle<HTMLButtonElement | null, HTMLButtonElement | null>(
    ref,
    () => element.current,
    [],
  );
  useLayoutEffect(() => {
    if (element.current) return registerTrigger(value, element.current);
  }, [registerTrigger, value]);

  return (
    <button
      {...button}
      {...accordion.getTriggerAttributes(value)}
      ref={element}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) accordion.toggle(value);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        const next = accordion.targetForKey(value, event.key);
        if (next === undefined) return;
        event.preventDefault();
        accordion.focusTrigger(next);
      }}
    />
  );
}
