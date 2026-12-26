'use client';

import { useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { useSelectReset } from '../select/use-select-reset';
import { TextInput, type TextInputProps } from '../text-input';
import type { UseComboboxReturn } from './use-combobox';

export type ComboboxInputAttributes = Omit<
  TextInputProps,
  | keyof UseComboboxReturn['inputAttributes']
  | 'defaultValue'
  | 'onValueChange'
  | 'readOnly'
  | 'clearable'
  | 'clearLabel'
  | 'clearClassName'
  | 'list'
  | 'aria-label'
  | 'aria-labelledby'
> &
  ({ 'aria-label': string } | { 'aria-labelledby': string });

export type ComboboxInputProps = ComboboxInputAttributes & { combobox: UseComboboxReturn };

export function ComboboxInput({
  combobox,
  name,
  form,
  ref,
  onBlur,
  onCompositionStart,
  onCompositionEnd,
  onClick,
  onKeyDown,
  ...input
}: ComboboxInputProps) {
  const element = useRef<HTMLInputElement>(null);
  const openAtCompositionStart = useRef(false);
  const { registerTrigger, reset } = combobox;
  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
    ref,
    () => element.current,
    [],
  );
  useLayoutEffect(() => {
    registerTrigger(element.current);
    return () => registerTrigger(null);
  }, [registerTrigger]);
  useSelectReset(element, reset);

  return (
    <>
      <TextInput
        autoComplete="off"
        {...input}
        {...combobox.inputAttributes}
        ref={element}
        form={form}
        onValueChange={combobox.setQuery}
        onCompositionStart={(event) => {
          openAtCompositionStart.current = combobox.open;
          onCompositionStart?.(event);
        }}
        onCompositionEnd={(event) => {
          onCompositionEnd?.(event);
          // An outside press can dismiss the list before the IME commits on blur.
          if (openAtCompositionStart.current && !combobox.open) event.preventDefault();
        }}
        onBlur={(event) => {
          onBlur?.(event);
          // No focusin event follows a blur to the document body.
          if (!event.defaultPrevented && !event.relatedTarget && combobox.open) combobox.close();
        }}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          const node = event.currentTarget;
          node.focus({ preventScroll: true });
          if (!combobox.open && combobox.selected) node.select();
          combobox.show();
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented) return;
          const key = event.key;
          if (
            event.nativeEvent.isComposing ||
            event.keyCode === 229 ||
            event.currentTarget.hasAttribute('data-composing')
          ) {
            // Escape belongs to the IME. Don't let a document-level dismiss listener close the list.
            if (key === 'Escape') event.stopPropagation();
            return;
          }
          if (event.altKey || event.ctrlKey || event.metaKey || (event.shiftKey && key !== 'Tab'))
            return;
          if (
            key === 'ArrowDown' ||
            key === 'ArrowUp' ||
            (combobox.open && (key === 'Home' || key === 'End'))
          ) {
            event.preventDefault();
            combobox.move(key);
          } else if (combobox.open && key === 'Enter') {
            event.preventDefault();
            if (combobox.active !== null) combobox.choose(combobox.active);
          } else if (combobox.open && key === 'Escape') {
            event.preventDefault();
            combobox.close();
          } else if (combobox.open && key === 'Tab') {
            combobox.close();
          }
        }}
      />
      {name && combobox.value !== null && (
        <input
          type="hidden"
          name={name}
          form={form}
          value={combobox.value}
          disabled={combobox.inputAttributes.disabled || combobox.selected?.disabled}
        />
      )}
    </>
  );
}
