'use client';

import { useImperativeHandle } from 'react';
import { useSelectReset } from '../select/use-select-reset';
import { TextInput, type TextInputProps } from '../text-input';
import type { UseTagsInputReturn } from './use-tags-input';

export type TagsInputAttributes = Omit<
  TextInputProps,
  | 'value'
  | 'defaultValue'
  | 'onValueChange'
  | 'disabled'
  | 'readOnly'
  | 'clearable'
  | 'clearLabel'
  | 'clearClassName'
  | 'required'
  | 'aria-label'
  | 'aria-labelledby'
> &
  ({ 'aria-label': string } | { 'aria-labelledby': string });

export type TagsInputFieldProps = TagsInputAttributes & { tags: UseTagsInputReturn };

export function TagsInputField({
  tags,
  ref,
  name,
  form,
  onKeyDown,
  onPaste,
  ...input
}: TagsInputFieldProps) {
  const { inputRef, disabled, readOnly } = tags;
  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
    ref,
    () => inputRef.current,
    [inputRef],
  );
  useSelectReset(inputRef, tags.reset);
  return (
    <>
      <TextInput
        autoComplete="off"
        {...input}
        ref={inputRef}
        form={form}
        disabled={disabled}
        readOnly={readOnly}
        value={tags.draft}
        onValueChange={(next) => {
          if (/[,，]$/.test(next)) tags.commit(next);
          else tags.setDraft(next);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (
            event.defaultPrevented ||
            disabled ||
            readOnly ||
            event.altKey ||
            event.metaKey ||
            event.ctrlKey
          )
            return;
          const node = event.currentTarget;
          if (
            event.nativeEvent.isComposing ||
            event.keyCode === 229 ||
            node.hasAttribute('data-composing')
          )
            return;
          if ((event.key === 'Enter' && node.value) || event.key === ',' || event.key === '，') {
            event.preventDefault();
            tags.commit(node.value);
          } else if (event.key === 'Backspace' && !node.value && !event.repeat) {
            const last = tags.value[tags.value.length - 1];
            if (last !== undefined) {
              event.preventDefault();
              tags.remove(last);
            }
          }
        }}
        onPaste={(event) => {
          onPaste?.(event);
          const node = event.currentTarget;
          if (event.defaultPrevented || disabled || readOnly || node.hasAttribute('data-composing'))
            return;
          const pasted = event.clipboardData.getData('text/plain');
          if (!/[,，\r\n]/.test(pasted)) return;
          event.preventDefault();
          const start = node.selectionStart ?? node.value.length;
          const end = node.selectionEnd ?? start;
          tags.commit(node.value.slice(0, start) + pasted + node.value.slice(end));
        }}
      />
      {name &&
        tags.value.map((tag) => (
          <input key={tag} type="hidden" name={name} form={form} value={tag} disabled={disabled} />
        ))}
    </>
  );
}
