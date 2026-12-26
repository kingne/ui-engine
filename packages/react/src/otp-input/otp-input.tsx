'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useRef } from 'react';
import { useTextEvents } from '../text-input/use-text-events';
import { useInputReset } from '../use-input-reset';
import { digits, type UseOtpInputOptions, useOtpInput } from './use-otp-input';

export type OtpInputProps = UseOtpInputOptions &
  Omit<
    ComponentPropsWithRef<'input'>,
    | keyof UseOtpInputOptions
    | 'type'
    | 'inputMode'
    | 'minLength'
    | 'maxLength'
    | 'pattern'
    | 'children'
    | 'checked'
    | 'defaultChecked'
  >;

export function OtpInput(props: OtpInputProps) {
  const otp = useOtpInput(props);
  const {
    value,
    defaultValue,
    onValueChange,
    length,
    ref,
    form,
    onBeforeInput,
    onPaste,
    autoComplete = otp.attributes.autoComplete,
    ...input
  } = props;
  const element = useRef<HTMLInputElement>(null);
  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
    ref,
    () => element.current,
    [],
  );
  useInputReset(element, form, otp.resetValue, otp.reset);
  const events = useTextEvents<HTMLInputElement>(otp, input);

  return (
    <input
      {...input}
      {...otp.attributes}
      {...events}
      ref={element}
      form={form}
      autoComplete={autoComplete}
      onBeforeInput={(event) => {
        onBeforeInput?.(event);
        if (event.defaultPrevented || otp.isComposing || event.nativeEvent.isComposing) return;
        // Reject non-digits before the native edit can replace selected digits or move the caret.
        if (event.data && !digits(event.data)) event.preventDefault();
      }}
      onPaste={(event) => {
        onPaste?.(event);
        if (event.defaultPrevented || otp.disabled || otp.readOnly || otp.isComposing) return;

        // Strip separators before the browser applies maxLength. Keep unselected digits intact.
        event.preventDefault();
        const node = event.currentTarget;
        const start = node.selectionStart ?? node.value.length;
        const end = node.selectionEnd ?? start;
        const room = otp.length - node.value.length + end - start;
        const pasted = digits(event.clipboardData.getData('text/plain')).slice(0, room);
        if (!pasted) return;

        const next = node.value.slice(0, start) + pasted + node.value.slice(end);
        otp.setValue(next);
        const caret = start + pasted.length;
        // A controlled parent may decline the edit or remove the input.
        queueMicrotask(() => {
          if (element.current === node && node.value === next) node.setSelectionRange(caret, caret);
        });
      }}
    />
  );
}
