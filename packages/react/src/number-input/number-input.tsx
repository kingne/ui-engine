'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useRef } from 'react';
import { useInputReset } from '../use-input-reset';
import { type UseNumberInputOptions, useNumberInput } from './use-number-input';

export type NumberInputProps = UseNumberInputOptions &
  Omit<
    ComponentPropsWithRef<'input'>,
    keyof UseNumberInputOptions | 'type' | 'role' | 'children' | 'checked' | 'defaultChecked'
  > & {
    'aria-valuenow'?: never;
    'aria-valuemin'?: never;
    'aria-valuemax'?: never;
  };

export function NumberInput(props: NumberInputProps) {
  const { attributes, setValue, resetValue, reset } = useNumberInput(props);
  const { value, defaultValue, onValueChange, ref, form, onChange, ...input } = props;
  const element = useRef<HTMLInputElement>(null);
  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
    ref,
    () => element.current,
    [],
  );
  useInputReset(element, form, String(resetValue ?? ''), reset);

  return (
    <input
      {...input}
      {...attributes}
      form={form}
      ref={element}
      onChange={(event) => {
        onChange?.(event);
        if (event.defaultPrevented || event.nativeEvent.defaultPrevented) return;
        const node = event.currentTarget;
        setValue(node.value === '' ? null : node.valueAsNumber);
      }}
    />
  );
}
