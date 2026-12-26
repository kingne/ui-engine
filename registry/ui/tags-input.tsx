'use client';

import './animations.css';

import {
  TagsInput as HeadlessTagsInput,
  TagsInputField as HeadlessTagsInputField,
  TagsInputItem as HeadlessTagsInputItem,
  type TagsInputFieldProps,
  type TagsInputItemProps,
  type TagsInputProps,
} from '@kingne/ui-engine-react';
import { textInputClassName } from './text-input';

const root = `flex min-h-11 w-full min-w-0 flex-wrap items-center gap-1.5 rounded-lg border border-border
  bg-background p-1.5 text-sm focus-within:border-primary focus-within:outline-2
  focus-within:outline-offset-2 focus-within:outline-primary data-disabled:opacity-50 data-readonly:bg-muted`;
const item = `inline-flex min-h-7 max-w-full items-center gap-1 rounded-md bg-primary/10 px-2 py-1
  text-sm font-medium text-primary [overflow-wrap:anywhere] [&>button]:inline-flex
  [&>button]:size-5 [&>button]:shrink-0 [&>button]:items-center [&>button]:justify-center
  [&>button]:rounded [&>button]:text-base [&>button]:enabled:cursor-pointer
  [&>button]:enabled:hover:bg-primary/15 [&>button]:disabled:cursor-not-allowed`;
const field = `h-7 min-w-0 flex-[1_1_7rem] bg-transparent px-1.5 text-sm placeholder:text-muted-foreground
  focus:outline-none disabled:cursor-not-allowed`;

export function TagsInputField({ className = '', ...props }: TagsInputFieldProps) {
  return (
    <HeadlessTagsInputField
      data-ui-motion="colors"
      {...props}
      className={`${textInputClassName} ${className}`}
    />
  );
}
export function TagsInputItem({ className = '', ...props }: TagsInputItemProps) {
  return (
    <HeadlessTagsInputItem data-ui-motion="colors" {...props} className={`${item} ${className}`} />
  );
}
export function TagsInput({
  className = '',
  itemClassName = '',
  inputClassName = '',
  ...props
}: TagsInputProps) {
  return (
    <HeadlessTagsInput
      data-ui-motion="colors"
      {...props}
      className={`${root} ${className}`}
      itemClassName={`${item} ${itemClassName}`}
      inputClassName={`${field} ${inputClassName}`}
    />
  );
}
