'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useRef } from 'react';
import { PopoverTrigger, type UsePopoverReturn } from './popover';
import { useSelectReset } from './select/use-select-reset';

export type PickerTriggerProps = {
  picker: { popover: UsePopoverReturn; reset: () => void };
  label: string;
  placeholder?: string | undefined;
} & Omit<
  ComponentPropsWithRef<'button'>,
  | 'type'
  | 'value'
  | 'defaultValue'
  | 'disabled'
  | 'popover'
  | 'aria-expanded'
  | 'aria-controls'
  | 'aria-haspopup'
>;

type PickerButtonProps = Omit<PickerTriggerProps, 'placeholder' | 'name'> & {
  text: string;
};

export function PickerButton({
  picker,
  ref,
  label,
  text,
  children,
  onClick,
  ...button
}: PickerButtonProps) {
  const node = useRef<HTMLButtonElement>(null);
  useImperativeHandle<HTMLButtonElement | null, HTMLButtonElement | null>(
    ref,
    () => node.current,
    [],
  );
  useSelectReset(node, picker.reset);
  return (
    <PopoverTrigger
      aria-label={`${label}，${text}`}
      {...button}
      ref={node}
      popover={picker.popover}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) event.currentTarget.focus({ preventScroll: true });
      }}
    >
      {children ?? text}
    </PopoverTrigger>
  );
}
