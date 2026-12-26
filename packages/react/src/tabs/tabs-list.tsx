'use client';

import { trackTabsIndicator } from '@kingne/ui-engine-dom';
import { type ComponentPropsWithRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { UseTabsReturn } from './use-tabs';

export type ListName = { 'aria-label': string } | { 'aria-labelledby': string };

export type TabsListProps = ListName &
  Omit<ComponentPropsWithRef<'div'>, 'role' | 'aria-orientation'> & {
    tabs: UseTabsReturn;
  };

export function TabsList({ tabs, onBlur, ...list }: TabsListProps) {
  return (
    <div
      {...list}
      role="tablist"
      aria-orientation={tabs.orientation}
      onBlur={(event) => {
        onBlur?.(event);
        if (!event.currentTarget.contains(event.relatedTarget)) tabs.setFocused(undefined);
      }}
    />
  );
}

export type TabsIndicatorProps = Omit<
  ComponentPropsWithRef<'span'>,
  'children' | 'role' | 'tabIndex' | 'aria-hidden' | 'hidden'
> & {
  tabs: UseTabsReturn;
};

export function TabsIndicator({ tabs, ref, ...props }: TabsIndicatorProps) {
  const element = useRef<HTMLSpanElement>(null);
  const tracker = useRef<ReturnType<typeof trackTabsIndicator>>(undefined);
  useImperativeHandle<HTMLSpanElement | null, HTMLSpanElement | null>(
    ref,
    () => element.current,
    [],
  );

  useLayoutEffect(() => {
    const current = trackTabsIndicator(element.current);
    tracker.current = current;
    return () => {
      current?.dispose();
      tracker.current = undefined;
    };
  }, []);

  useLayoutEffect(() => {
    const id =
      tabs.value === undefined ? undefined : tabs.getTabAttributes({ value: tabs.value }).id;
    tracker.current?.update(id, tabs.orientation);
  });

  return (
    <span {...props} ref={element} aria-hidden="true" hidden data-orientation={tabs.orientation} />
  );
}
