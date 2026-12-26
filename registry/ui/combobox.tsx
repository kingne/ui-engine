'use client';

import './animations.css';

import {
  type ComboboxContentProps,
  type ComboboxInputProps,
  type ComboboxOptionProps,
  type ComboboxProps,
  Combobox as HeadlessCombobox,
  ComboboxContent as HeadlessComboboxContent,
  ComboboxInput as HeadlessComboboxInput,
  ComboboxOption as HeadlessComboboxOption,
} from '@kingne/ui-engine-react';
import { selectContentClassName, selectOptionClassName } from './select';
import { textInputClassName } from './text-input';

const input = `${textInputClassName} w-56 max-w-full aria-expanded:border-primary`;
const content = `${selectContentClassName} [&>[role=status]]:p-3 [&>[role=status]]:text-muted-foreground`;

export function ComboboxInput({ className = '', ...props }: ComboboxInputProps) {
  return (
    <HeadlessComboboxInput data-ui-motion="colors" {...props} className={`${input} ${className}`} />
  );
}

export function ComboboxContent({ className = '', ...props }: ComboboxContentProps) {
  return (
    <HeadlessComboboxContent
      data-ui-motion="panel-enter"
      {...props}
      className={`${content} ${className}`}
    />
  );
}

export function ComboboxOption({ className = '', ...props }: ComboboxOptionProps) {
  return <HeadlessComboboxOption {...props} className={`${selectOptionClassName} ${className}`} />;
}

export function Combobox({
  className = '',
  contentProps,
  optionClassName = '',
  ...props
}: ComboboxProps) {
  return (
    <HeadlessCombobox
      data-ui-motion="colors"
      {...props}
      className={`${input} ${className}`}
      contentProps={{
        'data-ui-motion': 'panel-enter',
        ...contentProps,
        className: `${content} ${contentProps?.className ?? ''}`,
      }}
      optionClassName={`${selectOptionClassName} ${optionClassName}`}
    />
  );
}
