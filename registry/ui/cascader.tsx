'use client';

import './animations.css';

import {
  type CascaderContentProps,
  type CascaderProps,
  type CascaderTriggerProps,
  Cascader as HeadlessCascader,
  CascaderContent as HeadlessContent,
  CascaderTrigger as HeadlessTrigger,
} from '@kingne/ui-engine-react';
import { selectTriggerClassName } from './select';
import { textInputClassName } from './text-input';
import { treeItemClassName } from './tree';

const trigger = `${selectTriggerClassName} [&>span]:truncate`;
const panel = `z-30 w-max min-w-[min(18rem,calc(100vw-1rem))] max-w-[calc(100vw-1rem)] max-h-[calc(100dvh-1rem)]
  overflow-y-auto rounded-xl border border-border bg-background p-2.5 text-sm text-foreground shadow-lg
  [&>[role=status]]:p-3 [&>[role=status]]:text-muted-foreground
  [&>button]:mt-2 [&>button]:w-full [&>button]:cursor-pointer [&>button]:rounded-md [&>button]:bg-primary
  [&>button]:py-2 [&>button]:font-medium [&>button]:text-primary-foreground [&>button:hover]:bg-primary/90`;
const tree = 'mt-2 flex max-w-full overflow-x-auto overscroll-x-contain data-searching:max-w-lg';
const column = `grid max-h-64 min-w-28 flex-1 content-start gap-0.5 overflow-y-auto px-1
  not-first:border-s not-first:border-border first:ps-0 last:pe-0 sm:min-w-36 sm:last:min-w-40`;
const item = `${treeItemClassName} [&[role=treeitem]]:ps-2 aria-expanded:bg-primary/10 aria-expanded:text-primary
  [&>[data-tree-toggle]]:order-last [&>[data-tree-toggle]]:ms-auto
  [&:not([aria-expanded])>[data-tree-toggle]]:hidden
  [&[aria-expanded=true]>[data-tree-toggle]]:-rotate-90 rtl:[&[aria-expanded=true]>[data-tree-toggle]]:rotate-90`;

export function cascaderContentStyles({
  className = '',
  searchClassName = '',
  treeClassName = '',
  columnClassName = '',
  itemClassName = '',
}: Pick<
  CascaderContentProps,
  'className' | 'searchClassName' | 'treeClassName' | 'columnClassName' | 'itemClassName'
>) {
  return {
    className: `${panel} ${className}`,
    searchClassName: `${textInputClassName} w-full ${searchClassName}`,
    treeClassName: `${tree} ${treeClassName}`,
    columnClassName: `${column} ${columnClassName}`,
    itemClassName: `${item} ${itemClassName}`,
  };
}

export function CascaderTrigger({ className = '', ...props }: CascaderTriggerProps) {
  return (
    <HeadlessTrigger data-ui-motion="colors" {...props} className={`${trigger} ${className}`} />
  );
}

export function CascaderContent(props: CascaderContentProps) {
  return (
    <HeadlessContent data-ui-motion="panel-enter" {...props} {...cascaderContentStyles(props)} />
  );
}

export function Cascader({ triggerClassName = '', ...props }: CascaderProps) {
  return (
    <HeadlessCascader
      data-ui-motion="panel-enter"
      {...props}
      triggerClassName={`${trigger} ${triggerClassName}`}
      {...cascaderContentStyles(props)}
    />
  );
}
