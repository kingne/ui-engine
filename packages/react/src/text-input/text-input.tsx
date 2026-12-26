'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useRef } from 'react';
import { useInputReset } from '../use-input-reset';
import { type ClearOptions, TextClearButton } from './text-clear-button';
import { useTextEvents } from './use-text-events';
import { type UseTextInputOptions, useTextInput } from './use-text-input';

export type TextInputProps = UseTextInputOptions &
  ClearOptions &
  Omit<
    ComponentPropsWithRef<'input'>,
    keyof UseTextInputOptions | 'type' | 'children' | 'checked' | 'defaultChecked'
  >;

export function TextInput(props: TextInputProps) {
  const text = useTextInput(props);
  const {
    value,
    defaultValue,
    onValueChange,
    ref,
    form,
    clearable,
    clearLabel,
    clearClassName,
    ...input
  } = props;
  const element = useRef<HTMLInputElement>(null);
  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
    ref,
    () => element.current,
    [],
  );
  useInputReset(element, form, text.resetValue, text.reset);
  const events = useTextEvents<HTMLInputElement>(text, input);

  return (
    <>
      <input {...input} {...text.attributes} {...events} form={form} ref={element} />
      {clearable && (
        <TextClearButton
          text={text}
          element={element}
          label={clearLabel}
          className={clearClassName}
        />
      )}
    </>
  );
}
