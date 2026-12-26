'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { type UseCheckboxOptions, useCheckbox } from './use-checkbox';

export type CheckboxProps = UseCheckboxOptions & { 'aria-checked'?: never } & Omit<
    ComponentPropsWithRef<'input'>,
    'type' | 'role' | 'aria-checked' | 'checked' | 'defaultChecked' | 'disabled' | 'children'
  >;

export function Checkbox(props: CheckboxProps) {
  const { checked, attributes, indeterminate, check, uncheck, reset } = useCheckbox(props);
  const {
    checked: controlled,
    defaultChecked,
    disabled,
    onCheckedChange,
    onChange,
    ref,
    'aria-checked': ariaChecked,
    ...input
  } = props;
  const element = useRef<HTMLInputElement>(null);
  const committed = useRef(checked);
  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
    ref,
    () => element.current,
    [],
  );

  useLayoutEffect(() => {
    committed.current = checked;
    const node = element.current;
    if (!node) return;
    // The server can render data-indeterminate, but the native flag is a DOM property.
    node.indeterminate = indeterminate;
    if (controlled !== undefined) {
      node.defaultChecked = attributes.checked;
      return;
    }
    const form = node.form;
    if (!form) return;
    const onReset = (event: Event) => {
      // Wait for the form's reset handlers to finish before checking cancellation.
      queueMicrotask(() => {
        if (!event.defaultPrevented && element.current === node) reset();
      });
    };
    form.addEventListener('reset', onReset);
    return () => form.removeEventListener('reset', onReset);
  });

  return (
    <input
      {...input}
      {...attributes}
      ref={element}
      onChange={(event) => {
        const node = event.currentTarget;
        onChange?.(event);
        if (event.defaultPrevented || event.nativeEvent.defaultPrevented) {
          // The browser rolls back a canceled click after React restores checked.
          queueMicrotask(() => {
            if (element.current !== node) return;
            node.checked = committed.current === true;
            node.indeterminate = committed.current === 'indeterminate';
          });
          return;
        }
        if (node.checked) check();
        else uncheck();
        // Activation clears the flag even when a controlled parent declines the request.
        if (controlled !== undefined) node.indeterminate = committed.current === 'indeterminate';
      }}
    />
  );
}
