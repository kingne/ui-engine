'use client';

import type { MouseEventHandler, ReactNode } from 'react';
import {
  PopoverClose,
  PopoverContent,
  type PopoverContentProps,
  PopoverTrigger,
  type UsePopoverOptions,
  usePopover,
} from './popover';
import { Portal, type PortalProps } from './portal';

export type PopconfirmProps = UsePopoverOptions &
  Pick<PortalProps, 'container'> &
  Omit<
    PopoverContentProps,
    | 'popover'
    | 'title'
    | 'children'
    | 'aria-label'
    | 'aria-labelledby'
    | 'aria-describedby'
    | 'onCancel'
  > & {
    trigger: ReactNode;
    title: ReactNode;
    description?: ReactNode;
    onConfirm: MouseEventHandler<HTMLButtonElement>;
    onCancel?: MouseEventHandler<HTMLButtonElement>;
    confirmDisabled?: boolean;
    confirmLabel?: ReactNode;
    cancelLabel?: ReactNode;
    triggerClassName?: string;
    confirmClassName?: string;
    cancelClassName?: string;
    'data-ui-motion'?: string;
  };

export function Popconfirm(props: PopconfirmProps) {
  const popover = usePopover(props);
  const {
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    trigger,
    title,
    description,
    container,
    onConfirm,
    onCancel,
    confirmDisabled,
    confirmLabel = '确认',
    cancelLabel = '取消',
    triggerClassName,
    confirmClassName,
    cancelClassName,
    ...panel
  } = props;
  const descriptionId =
    description == null ? undefined : `${popover.contentAttributes.id}-description`;
  return (
    <>
      <PopoverTrigger popover={popover} className={triggerClassName}>
        {trigger}
      </PopoverTrigger>
      <Portal container={container}>
        <PopoverContent
          {...panel}
          popover={popover}
          aria-labelledby={popover.titleId}
          aria-describedby={descriptionId}
        >
          <h2 id={popover.titleId}>{title}</h2>
          {descriptionId && <div id={descriptionId}>{description}</div>}
          <div data-actions="">
            <PopoverClose popover={popover} className={cancelClassName} onClick={onCancel}>
              {cancelLabel}
            </PopoverClose>
            <PopoverClose
              popover={popover}
              className={confirmClassName}
              disabled={disabled || confirmDisabled}
              onClick={onConfirm}
            >
              {confirmLabel}
            </PopoverClose>
          </div>
        </PopoverContent>
      </Portal>
    </>
  );
}
