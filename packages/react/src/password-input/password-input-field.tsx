'use client';

import { type ComponentPropsWithRef, useImperativeHandle } from 'react';
import { useTextEvents } from '../text-input/use-text-events';
import { useInputReset } from '../use-input-reset';
import type { UsePasswordInputReturn } from './use-password-input';

export type PasswordInputAttributes = Omit<
  ComponentPropsWithRef<'input'>,
  | keyof UsePasswordInputReturn['attributes']
  | 'defaultValue'
  | 'children'
  | 'checked'
  | 'defaultChecked'
>;

export type PasswordInputFieldProps = PasswordInputAttributes & {
  password: UsePasswordInputReturn;
};

export function PasswordInputField({ password, ref, form, ...input }: PasswordInputFieldProps) {
  const { inputRef, attributes, resetValue, reset } = password;
  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
    ref,
    () => inputRef.current,
    [inputRef],
  );
  useInputReset(inputRef, form, resetValue, reset);
  const events = useTextEvents<HTMLInputElement>(password, input);
  return <input {...input} {...attributes} {...events} ref={inputRef} form={form} />;
}
