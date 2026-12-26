'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useRef } from 'react';
import { useInputReset } from '../use-input-reset';
import { type UseColorPickerOptions, useColorPicker } from './use-color-picker';

export type ColorPickerProps = UseColorPickerOptions &
  Omit<
    ComponentPropsWithRef<'input'>,
    | keyof UseColorPickerOptions
    | 'type'
    | 'role'
    | 'children'
    | 'checked'
    | 'defaultChecked'
    | 'readOnly'
    | 'alpha'
    | 'colorSpace'
  >;

export function ColorPicker(props: ColorPickerProps) {
  const picker = useColorPicker(props);
  const { value, defaultValue, onValueChange, onChange, ref, ...input } = props;
  const element = useRef<HTMLInputElement>(null);
  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
    ref,
    () => element.current,
    [],
  );
  useInputReset(element, input.form, picker.resetValue, picker.reset);
  return (
    <input
      {...input}
      {...picker.attributes}
      ref={element}
      onChange={(event) => {
        onChange?.(event);
        if (!event.defaultPrevented && !event.nativeEvent.defaultPrevented) {
          picker.setValue(event.currentTarget.value);
        }
      }}
    />
  );
}
