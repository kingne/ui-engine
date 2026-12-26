'use client';

import { Field } from '@kingne/ui-engine-core';
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useFieldSubscription } from '../use-field';

export type UseTooltipOptions = {
  disabled?: boolean;
  delay?: number;
  closeDelay?: number;
} & (
  | { open: boolean; defaultOpen?: never; onOpenChange: (next: boolean) => void }
  | { open?: never; defaultOpen?: boolean; onOpenChange?: (next: boolean) => void }
);

export function useTooltip(options: UseTooltipOptions = {}) {
  const {
    open: controlled,
    defaultOpen = false,
    onOpenChange,
    disabled = false,
    delay = 400,
    closeDelay = 150,
  } = options;
  const id = useId();
  const [trigger, registerTrigger] = useState<HTMLElement | null>(null);
  const [field] = useState(() => (controlled === undefined ? new Field(defaultOpen) : null));
  const subscribe = useFieldSubscription(field);
  const focused = useRef(false);
  const hovered = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function read() {
    if (field && controlled === undefined) return field.get();
    if (!field && controlled !== undefined) return controlled;
    throw new Error(
      'useTooltip cannot switch between controlled and uncontrolled modes while mounted',
    );
  }

  const open = useSyncExternalStore(subscribe, read, read);

  function request(next: boolean) {
    clearTimeout(timer.current);
    if ((next && disabled) || read() === next) return;
    field?.set(next);
    onOpenChange?.(next);
  }

  // A delayed hover must use the most recently committed controlled value and callback.
  const latest = useRef(request);
  useLayoutEffect(() => {
    latest.current = request;
  });

  useLayoutEffect(() => {
    if (!trigger || disabled) {
      hovered.current = false;
      focused.current = false;
    }
    if (disabled && field) latest.current(false);
    return () => clearTimeout(timer.current);
  }, [trigger, disabled, field]);

  useEffect(() => {
    if (!open || !trigger) return;
    const doc = trigger.ownerDocument;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      latest.current(false);
    };
    doc.addEventListener('keydown', handleEscape);
    return () => doc.removeEventListener('keydown', handleEscape);
  }, [open, trigger]);

  function enter() {
    if (disabled) return;
    hovered.current = true;
    clearTimeout(timer.current);
    if (read()) return;
    if (delay <= 0) request(true);
    else timer.current = setTimeout(() => latest.current(true), delay);
  }

  function leave() {
    hovered.current = false;
    clearTimeout(timer.current);
    if (focused.current || !read()) return;
    // Allow the pointer to cross the gap between the trigger and the tooltip.
    if (closeDelay <= 0) request(false);
    else timer.current = setTimeout(() => latest.current(false), closeDelay);
  }

  function focus() {
    focused.current = true;
    request(true);
  }

  function blur() {
    focused.current = false;
    if (!hovered.current) request(false);
  }

  return {
    open,
    trigger,
    registerTrigger,
    show: () => request(true),
    close: () => request(false),
    enter,
    leave,
    focus,
    blur,
    triggerAttributes: { type: 'button', disabled, 'aria-describedby': id } as const,
    contentAttributes: { id, role: 'tooltip' } as const,
  };
}

export type UseTooltipReturn = ReturnType<typeof useTooltip>;
