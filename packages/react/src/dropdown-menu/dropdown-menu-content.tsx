'use client';

import { type PositionOptions, trackPosition } from '@kingne/ui-engine-dom';
import { type ComponentPropsWithRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { useDismiss } from '../use-dismiss';
import type { UseDropdownMenuReturn } from './use-dropdown-menu';

export type DropdownMenuContentProps = PositionOptions &
  Omit<
    ComponentPropsWithRef<'div'>,
    keyof UseDropdownMenuReturn['contentAttributes'] | 'hidden' | 'onSelect'
  > & { menu: UseDropdownMenuReturn };

export function DropdownMenuContent({
  menu,
  ref,
  side = 'bottom',
  align = 'start',
  offset = 8,
  style,
  onKeyDown,
  onFocus,
  ...content
}: DropdownMenuContentProps) {
  const element = useRef<HTMLDivElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);
  const trigger = menu.open ? menu.trigger : null;
  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(ref, () => element.current, []);

  useLayoutEffect(() => {
    const panel = element.current;
    if (!panel || !trigger) return;
    panel.hidden = false;
    return trackPosition(trigger, panel, { side, align, offset });
  }, [trigger, side, align, offset]);

  // Only move focus after an accepted open/close or when the focused item disappears.
  useLayoutEffect(() => {
    const panel = element.current;
    if (!panel) return;
    const previous = lastFocused.current;
    if (!trigger) {
      const root = panel.getRootNode() as Document | ShadowRoot;
      if (panel.contains(root.activeElement)) menu.trigger?.focus({ preventScroll: true });
      lastFocused.current = null;
      panel.hidden = true;
    } else if (
      !previous ||
      !panel.contains(previous) ||
      previous.matches(':disabled') ||
      panel.matches(':focus')
    ) {
      if (!menu.focusInitial()) panel.focus({ preventScroll: true });
    }
  });

  useDismiss(trigger, element, menu.close);

  return (
    <div
      {...content}
      id={menu.contentAttributes.id}
      role="menu"
      tabIndex={-1}
      aria-labelledby={menu.triggerAttributes.id}
      ref={element}
      hidden
      style={{ ...style, position: 'fixed' }}
      onFocus={(event) => {
        lastFocused.current = event.target;
        onFocus?.(event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        // Leave native Tab navigation intact, including Shift+Tab from a Portal.
        if (!event.defaultPrevented && event.key === 'Tab') menu.close();
      }}
    />
  );
}
