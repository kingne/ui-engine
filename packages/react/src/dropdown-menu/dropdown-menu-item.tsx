'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { UseDropdownMenuReturn } from './use-dropdown-menu';

export type DropdownMenuItemProps = Omit<
  ComponentPropsWithRef<'button'>,
  'type' | 'role' | 'tabIndex' | 'disabled' | 'aria-disabled' | 'value'
> & { menu: UseDropdownMenuReturn; value: string };

export function DropdownMenuItem({
  menu,
  value,
  ref,
  onClick,
  onKeyDown,
  ...button
}: DropdownMenuItemProps) {
  const element = useRef<HTMLButtonElement>(null);
  const { registerItem } = menu;
  useImperativeHandle<HTMLButtonElement | null, HTMLButtonElement | null>(
    ref,
    () => element.current,
    [],
  );
  useLayoutEffect(() => {
    if (element.current) return registerItem(value, element.current);
  }, [registerItem, value]);

  return (
    <button
      {...button}
      {...menu.getItemAttributes(value)}
      ref={element}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        const next = menu.targetForKey(value, event.key);
        if (next === undefined) return;
        event.preventDefault();
        menu.focusItem(next);
      }}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) menu.select(value);
      }}
    />
  );
}
