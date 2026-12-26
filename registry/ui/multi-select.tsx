'use client';

import './animations.css';

import {
  MultiSelect as HeadlessMultiSelect,
  MultiSelectContent as HeadlessMultiSelectContent,
  MultiSelectTrigger as HeadlessMultiSelectTrigger,
  type MultiSelectContentProps,
  type MultiSelectItem,
  type MultiSelectProps,
  type MultiSelectTriggerProps,
} from '@kingne/ui-engine-react';
import { checkboxClassName } from './checkbox';
import { selectTriggerClassName } from './select';
import { textInputClassName } from './text-input';

const trigger = `${selectTriggerClassName} [&>span]:truncate`;
const panel = `z-20 box-border max-h-[calc(100dvh-1rem)] w-64 max-w-[calc(100vw-1rem)]
  overflow-y-auto rounded-xl border border-border bg-background p-2.5 text-sm text-foreground shadow-lg
  [&>[data-options]]:my-2 [&>[data-options]]:max-h-48 [&>[data-options]]:overflow-y-auto
  [&>[data-options]>label]:flex [&>[data-options]>label]:min-h-10 [&>[data-options]>label]:items-center
  [&>[data-options]>label]:gap-2.5 [&>[data-options]>label]:rounded-md [&>[data-options]>label]:px-2
  [&>[data-options]>label]:cursor-pointer [&>[data-options]>label:hover]:bg-muted
  [&>[data-options]>label:has(:disabled)]:cursor-not-allowed [&>[data-options]>label:has(:disabled)]:text-muted-foreground
  [&_[role=status]]:p-3 [&_[role=status]]:text-muted-foreground
  [&>[data-actions]]:flex [&>[data-actions]]:items-center [&>[data-actions]]:justify-between
  [&>[data-actions]]:border-t [&>[data-actions]]:border-border [&>[data-actions]]:pt-2
  [&>[data-actions]>button]:rounded-md [&>[data-actions]>button]:px-2 [&>[data-actions]>button]:py-1.5
  [&>[data-actions]>button:enabled]:cursor-pointer [&>[data-actions]>button:disabled]:opacity-45
  [&>[data-actions]>button:last-child]:bg-primary [&>[data-actions]>button:last-child]:text-primary-foreground`;

function contentStyles({
  className = '',
  searchClassName = '',
  checkboxClassName: box = '',
}: Pick<MultiSelectContentProps, 'className' | 'searchClassName' | 'checkboxClassName'>) {
  return {
    className: `${panel} ${className}`,
    searchClassName: `${textInputClassName} w-full ${searchClassName}`,
    checkboxClassName: `${checkboxClassName} ${box}`,
  };
}

export function MultiSelectTrigger({ className = '', ...props }: MultiSelectTriggerProps) {
  return (
    <HeadlessMultiSelectTrigger
      data-ui-motion="colors"
      {...props}
      className={`${trigger} ${className}`}
    />
  );
}
export function MultiSelectContent(props: MultiSelectContentProps) {
  return (
    <HeadlessMultiSelectContent data-ui-motion="panel-enter" {...props} {...contentStyles(props)} />
  );
}
export function MultiSelect<Item extends MultiSelectItem>({
  className = '',
  contentProps = {},
  ...props
}: MultiSelectProps<Item>) {
  return (
    <HeadlessMultiSelect
      data-ui-motion="colors"
      {...props}
      className={`${trigger} ${className}`}
      contentProps={{
        'data-ui-motion': 'panel-enter',
        ...contentProps,
        ...contentStyles(contentProps),
      }}
    />
  );
}
