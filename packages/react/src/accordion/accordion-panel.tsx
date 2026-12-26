'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { UseAccordionReturn } from './use-accordion';

export type AccordionPanelProps = Omit<
  ComponentPropsWithRef<'div'>,
  'id' | 'role' | 'aria-labelledby' | 'hidden'
> & { accordion: UseAccordionReturn; value: string };

export function AccordionPanel({ accordion, value, ref, ...panel }: AccordionPanelProps) {
  const element = useRef<HTMLDivElement>(null);
  const { focusTrigger } = accordion;
  const attributes = accordion.getPanelAttributes(value);
  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(ref, () => element.current, []);
  useLayoutEffect(() => {
    const node = element.current;
    // A controlled close can hide the focused control without a trigger click.
    if (attributes.hidden && node?.contains(node.ownerDocument.activeElement)) focusTrigger(value);
  }, [attributes.hidden, focusTrigger, value]);

  return <div {...panel} {...attributes} ref={element} />;
}
