'use client';

import type { ReactNode } from 'react';
import { TooltipContent, type TooltipContentProps } from './tooltip-content';
import { TooltipTrigger, type TooltipTriggerProps } from './tooltip-trigger';
import { type UseTooltipOptions, useTooltip } from './use-tooltip';

export type TooltipProps = UseTooltipOptions &
  Omit<TooltipContentProps, 'tooltip'> & {
    trigger: ReactNode;
    triggerProps?: Omit<TooltipTriggerProps, 'tooltip' | 'children'>;
  };

export function Tooltip(props: TooltipProps) {
  const tooltip = useTooltip(props);
  const {
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    delay,
    closeDelay,
    trigger,
    triggerProps,
    ...content
  } = props;
  return (
    <>
      <TooltipTrigger {...triggerProps} tooltip={tooltip}>
        {trigger}
      </TooltipTrigger>
      <TooltipContent {...content} tooltip={tooltip} />
    </>
  );
}
