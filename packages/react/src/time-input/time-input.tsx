'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useRef } from 'react';
import { useInputReset } from '../use-input-reset';
import { type UseTimeInputOptions, useTimeInput } from './use-time-input';

export type TimeInputProps = UseTimeInputOptions &
  Omit<
    ComponentPropsWithRef<'input'>,
    | keyof UseTimeInputOptions
    | 'type'
    | 'role'
    | 'children'
    | 'checked'
    | 'defaultChecked'
    | 'pattern'
    | 'minLength'
    | 'maxLength'
    | 'placeholder'
  >;

export function TimeInput(props: TimeInputProps) {
  const { attributes, setValue, resetValue, reset } = useTimeInput(props);
  const { value, defaultValue, onValueChange, ref, form, onChange, ...input } = props;
  const element = useRef<HTMLInputElement>(null);
  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
    ref,
    () => element.current,
    [],
  );
  useInputReset(element, form, resetValue, reset);

  return (
    <input
      {...input}
      {...attributes}
      form={form}
      ref={element}
      onChange={(event) => {
        onChange?.(event);
        if (event.defaultPrevented || event.nativeEvent.defaultPrevented) return;
        setValue(event.currentTarget.value);
      }}
    />
  );
}
