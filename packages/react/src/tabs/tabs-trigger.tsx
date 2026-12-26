'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { UseTabsReturn } from './use-tabs';

export type TabsTriggerProps = Omit<
  ComponentPropsWithRef<'button'>,
  'id' | 'role' | 'type' | 'disabled' | 'tabIndex' | 'aria-selected' | 'aria-controls' | 'value'
> & {
  tabs: UseTabsReturn;
  value: string;
};

export function TabsTrigger({
  tabs,
  value,
  ref,
  onFocus,
  onClick,
  onKeyDown,
  ...button
}: TabsTriggerProps) {
  const element = useRef<HTMLButtonElement>(null);
  const { registerTrigger } = tabs;
  useImperativeHandle<HTMLButtonElement | null, HTMLButtonElement | null>(
    ref,
    () => element.current,
    [],
  );
  useLayoutEffect(() => {
    if (element.current) return registerTrigger(value, element.current);
  }, [registerTrigger, value]);

  const item = { value, disabled: !tabs.isEnabled(value) };
  return (
    <button
      {...button}
      {...tabs.getTabAttributes(item, tabs.tabStop)}
      ref={element}
      onFocus={(event) => {
        tabs.setFocused(value);
        onFocus?.(event);
      }}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) tabs.select(value);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        const node = event.currentTarget;
        const direction =
          node.closest('[dir]')?.getAttribute('dir') ??
          node.ownerDocument.defaultView?.getComputedStyle(node).direction;
        const next = tabs.targetForKey(value, event.key, direction === 'rtl');
        if (next === undefined) return;
        event.preventDefault();
        tabs.focusTrigger(next);
        if (tabs.activationMode === 'automatic') tabs.select(next);
      }}
    />
  );
}
