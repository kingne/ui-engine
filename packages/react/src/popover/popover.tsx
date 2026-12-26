'use client';

import type { ReactNode } from 'react';
import { PopoverClose, PopoverTrigger } from './popover-buttons';
import { PopoverContent, type PopoverContentProps } from './popover-content';
import { type UsePopoverOptions, usePopover } from './use-popover';

export type PopoverProps = UsePopoverOptions &
  Omit<PopoverContentProps, 'popover' | 'aria-label' | 'aria-labelledby' | 'title'> & {
    trigger: ReactNode;
    title: ReactNode;
    closeLabel?: ReactNode;
    triggerClassName?: string;
    closeClassName?: string;
  };

export function Popover(props: PopoverProps) {
  const popover = usePopover(props);
  const {
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    title,
    trigger,
    closeLabel = '关闭',
    triggerClassName,
    closeClassName,
    children,
    ...content
  } = props;
  return (
    <>
      <PopoverTrigger popover={popover} className={triggerClassName}>
        {trigger}
      </PopoverTrigger>
      <PopoverContent {...content} popover={popover} aria-labelledby={popover.titleId}>
        <h2 id={popover.titleId}>{title}</h2>
        {children}
        <PopoverClose popover={popover} className={closeClassName}>
          {closeLabel}
        </PopoverClose>
      </PopoverContent>
    </>
  );
}
