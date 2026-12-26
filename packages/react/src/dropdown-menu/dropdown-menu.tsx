'use client';

import type { ReactNode } from 'react';
import { DropdownMenuContent, type DropdownMenuContentProps } from './dropdown-menu-content';
import { DropdownMenuItem } from './dropdown-menu-item';
import { DropdownMenuTrigger, type DropdownMenuTriggerProps } from './dropdown-menu-trigger';
import {
  type DropdownMenuOption,
  type UseDropdownMenuOptions,
  useDropdownMenu,
} from './use-dropdown-menu';

export type DropdownMenuProps = UseDropdownMenuOptions<DropdownMenuOption & { label: ReactNode }> &
  Omit<DropdownMenuContentProps, 'menu' | 'children'> & {
    trigger: ReactNode;
    triggerProps?: Omit<DropdownMenuTriggerProps, 'menu' | 'children'>;
    itemClassName?: string;
  };

export function DropdownMenu(props: DropdownMenuProps) {
  const menu = useDropdownMenu(props);
  const {
    items,
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    onSelect,
    trigger,
    triggerProps,
    itemClassName,
    ...content
  } = props;
  return (
    <>
      <DropdownMenuTrigger {...triggerProps} menu={menu}>
        {trigger}
      </DropdownMenuTrigger>
      <DropdownMenuContent {...content} menu={menu}>
        {items.map((item) => (
          <DropdownMenuItem
            key={item.value}
            menu={menu}
            value={item.value}
            className={itemClassName}
          >
            {item.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </>
  );
}
