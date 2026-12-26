'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useRef } from 'react';
import { type ClearOptions, TextClearButton } from '../text-input/text-clear-button';
import { useTextEvents } from '../text-input/use-text-events';
import { useInputReset } from '../use-input-reset';
import { type UseTextareaOptions, useTextarea } from './use-textarea';

export type TextareaProps = UseTextareaOptions &
  ClearOptions &
  Omit<ComponentPropsWithRef<'textarea'>, keyof UseTextareaOptions | 'children'>;

export function Textarea(props: TextareaProps) {
  const text = useTextarea(props);
  const {
    value,
    defaultValue,
    onValueChange,
    ref,
    form,
    clearable,
    clearLabel,
    clearClassName,
    ...textarea
  } = props;
  const element = useRef<HTMLTextAreaElement>(null);
  useImperativeHandle<HTMLTextAreaElement | null, HTMLTextAreaElement | null>(
    ref,
    () => element.current,
    [],
  );
  useInputReset(element, form, text.resetValue, text.reset);
  const events = useTextEvents<HTMLTextAreaElement>(text, textarea);

  return (
    <>
      <textarea {...textarea} {...text.attributes} {...events} form={form} ref={element} />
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
