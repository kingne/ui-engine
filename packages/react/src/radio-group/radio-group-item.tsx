'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { UseRadioGroupReturn } from './use-radio-group';

export type RadioGroupItemProps = Omit<
  ComponentPropsWithRef<'input'>,
  | keyof ReturnType<UseRadioGroupReturn['getItemAttributes']>
  | 'role'
  | 'aria-checked'
  | 'defaultChecked'
  | 'defaultValue'
  | 'children'
> & { group: UseRadioGroupReturn; value: string; 'aria-checked'?: never };

export function RadioGroupItem({
  group,
  value,
  ref,
  onFocus,
  onBlur,
  onKeyDown,
  onChange,
  'aria-checked': ariaChecked,
  ...input
}: RadioGroupItemProps) {
  const element = useRef<HTMLInputElement>(null);
  const { registerItem } = group;
  const attributes = group.getItemAttributes(value);
  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
    ref,
    () => element.current,
    [],
  );
  useLayoutEffect(() => {
    if (element.current) return registerItem(value, element.current);
  }, [registerItem, value]);
  useLayoutEffect(() => {
    // FormData must already reflect reset before the group's microtask runs.
    if (element.current) element.current.defaultChecked = group.resetValue === value;
  }, [group.resetValue, value]);

  return (
    <input
      {...input}
      {...attributes}
      ref={element}
      onFocus={(event) => {
        group.setFocused(value);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        group.setFocused(null);
        onBlur?.(event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        const node = event.currentTarget;
        const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
        const rtl =
          horizontal && node.ownerDocument.defaultView?.getComputedStyle(node).direction === 'rtl';
        const next = group.targetForKey(value, event.key, rtl);
        if (next === undefined) return;
        event.preventDefault();
        const target = group.getItemNode(next);
        if (!target || target === node) return;
        target.focus();
        // Use the same cancelable click/change path as a pointer or Space.
        if (!target.checked) target.click();
      }}
      onChange={(event) => {
        onChange?.(event);
        if (event.defaultPrevented || event.nativeEvent.defaultPrevented) {
          // The browser can undo both the old and new radio after React's commit.
          queueMicrotask(group.restoreChecked);
          return;
        }
        if (event.currentTarget.checked) group.select(value);
      }}
    />
  );
}
