'use client';

import './animations.css';

import {
  TreeSelectContent as HeadlessContent,
  TreeSelect as HeadlessTreeSelect,
  TreeSelectTrigger as HeadlessTrigger,
  type TreeSelectContentProps,
  type TreeSelectProps,
  type TreeSelectTriggerProps,
} from '@kingne/ui-engine-react';
import { selectTriggerClassName } from './select';
import { textInputClassName } from './text-input';
import { treeClassName, treeItemClassName } from './tree';

const trigger = `${selectTriggerClassName} [&>span]:truncate`;
const panel = `z-30 w-72 max-w-[calc(100vw-1rem)] max-h-[calc(100dvh-1rem)] overflow-y-auto rounded-xl
  border border-border bg-background p-2.5 text-sm text-foreground shadow-lg
  [&>[role=status]]:p-3 [&>[role=status]]:text-muted-foreground
  [&>button]:mt-2 [&>button]:w-full [&>button]:cursor-pointer [&>button]:rounded-md [&>button]:bg-primary
  [&>button]:py-2 [&>button]:font-medium [&>button]:text-primary-foreground [&>button:hover]:bg-primary/90`;

export function treeSelectContentStyles({
  className = '',
  searchClassName = '',
  treeClassName: tree = '',
  itemClassName = '',
}: Pick<
  TreeSelectContentProps,
  'className' | 'searchClassName' | 'treeClassName' | 'itemClassName'
>) {
  return {
    className: `${panel} ${className}`,
    searchClassName: `${textInputClassName} w-full ${searchClassName}`,
    treeClassName: `${treeClassName} mt-2 max-h-72 overflow-y-auto ${tree}`,
    itemClassName: `${treeItemClassName} ${itemClassName}`,
  };
}

export function TreeSelectTrigger({ className = '', ...props }: TreeSelectTriggerProps) {
  return (
    <HeadlessTrigger data-ui-motion="colors" {...props} className={`${trigger} ${className}`} />
  );
}

export function TreeSelectContent(props: TreeSelectContentProps) {
  return (
    <HeadlessContent data-ui-motion="panel-enter" {...props} {...treeSelectContentStyles(props)} />
  );
}

export function TreeSelect({ triggerClassName = '', ...props }: TreeSelectProps) {
  return (
    <HeadlessTreeSelect
      data-ui-motion="panel-enter"
      {...props}
      triggerClassName={`${trigger} ${triggerClassName}`}
      {...treeSelectContentStyles(props)}
    />
  );
}
