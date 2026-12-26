'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useRef } from 'react';
import { useInputReset } from '../use-input-reset';
import { type UseSliderOptions, useSlider } from './use-slider';

export type SliderProps = UseSliderOptions &
  Omit<
    ComponentPropsWithRef<'input'>,
    | keyof UseSliderOptions
    | 'type'
    | 'role'
    | 'children'
    | 'checked'
    | 'defaultChecked'
    | 'aria-valuenow'
    | 'aria-valuemin'
    | 'aria-valuemax'
  > & {
    'aria-valuenow'?: never;
    'aria-valuemin'?: never;
    'aria-valuemax'?: never;
  };

export function Slider(props: SliderProps) {
  const { attributes, setValue, reset, resetValue } = useSlider(props);
  const {
    value,
    defaultValue,
    min,
    max,
    step,
    disabled,
    onValueChange,
    onChange,
    ref,
    form,
    ...input
  } = props;
  const element = useRef<HTMLInputElement>(null);
  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
    ref,
    () => element.current,
    [],
  );

  useInputReset(element, form, value === undefined ? String(resetValue) : undefined, reset);

  return (
    <input
      {...input}
      {...attributes}
      form={form}
      ref={element}
      onChange={(event) => {
        onChange?.(event);
        if (!event.defaultPrevented && !event.nativeEvent.defaultPrevented) {
          setValue(event.currentTarget.valueAsNumber);
        }
      }}
    />
  );
}
