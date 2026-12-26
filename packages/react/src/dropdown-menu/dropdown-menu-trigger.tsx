'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { UseDropdownMenuReturn } from './use-dropdown-menu';

export type DropdownMenuTriggerProps = Omit<
  ComponentPropsWithRef<'button'>,
  keyof UseDropdownMenuReturn['triggerAttributes']
> & { menu: UseDropdownMenuReturn };

export function DropdownMenuTrigger({
  menu,
  ref,
  onClick,
  onKeyDown,
  ...button
}: DropdownMenuTriggerProps) {
  const element = useRef<HTMLButtonElement>(null);
  const { registerTrigger } = menu;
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
      {...menu.triggerAttributes}
      ref={element}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) menu.toggle();
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        menu.openAt(event.key === 'ArrowUp' ? 'last' : 'first');
      }}
    />
  );
}
