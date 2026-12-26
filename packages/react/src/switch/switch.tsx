'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { type UseSwitchOptions, useSwitch } from './use-switch';

export type SwitchProps = UseSwitchOptions & { 'aria-checked'?: never } & Omit<
    ComponentPropsWithRef<'input'>,
    'type' | 'role' | 'aria-checked' | 'checked' | 'defaultChecked' | 'disabled' | 'children'
  >;

export function Switch(props: SwitchProps) {
  const { attributes, check, uncheck, reset } = useSwitch(props);
  const {
    checked,
    defaultChecked,
    disabled,
    onCheckedChange,
    onChange,
    ref,
    'aria-checked': ariaChecked,
    ...input
  } = props;
  const element = useRef<HTMLInputElement>(null);
  const committed = useRef(attributes.checked);
  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
    ref,
    () => element.current,
    [],
  );

  useLayoutEffect(() => {
    committed.current = attributes.checked;
    const node = element.current;
    if (!node) return;
    if (checked !== undefined) {
      // A native reset must preserve the parent's committed value.
      node.defaultChecked = checked;
      return;
    }
    const form = node.form;
    if (!form) return;

    function onReset(event: Event) {
      // Let all reset handlers run before checking cancellation.
      queueMicrotask(() => {
        if (!event.defaultPrevented && element.current === node) reset();
      });
    }
    form.addEventListener('reset', onReset);
    return () => form.removeEventListener('reset', onReset);
  });

  return (
    <input
      {...input}
      {...attributes}
      ref={element}
      onChange={(event) => {
        onChange?.(event);
        // React dispatches click and change separately for the same native click.
        if (event.defaultPrevented || event.nativeEvent.defaultPrevented) {
          // The browser rolls back a canceled click after React restores the input.
          const node = event.currentTarget;
          queueMicrotask(() => {
            if (element.current === node) node.checked = committed.current;
          });
          return;
        }
        if (event.currentTarget.checked) check();
        else uncheck();
      }}
    />
  );
}
