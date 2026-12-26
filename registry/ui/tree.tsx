'use client';

import './animations.css';

import {
  Tree as HeadlessTree,
  TreeItem as HeadlessTreeItem,
  TreeRoot as HeadlessTreeRoot,
  type TreeItemProps,
  type TreeProps,
  type TreeRootProps,
} from '@kingne/ui-engine-react';

export const treeClassName = 'grid min-w-0 gap-0.5 text-sm text-foreground';
export const treeItemClassName = `flex min-h-9 min-w-0 select-none items-center gap-2 rounded-md pe-2 ps-[calc(0.25rem+var(--tree-depth)*1.25rem)] text-start wrap-anywhere
  aria-[disabled=false]:cursor-pointer aria-[disabled=false]:hover:bg-muted aria-disabled:cursor-not-allowed aria-disabled:opacity-45
  focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary
  aria-selected:bg-primary/10 aria-selected:font-medium aria-selected:text-primary
  [&>[data-tree-toggle]]:grid [&>[data-tree-toggle]]:size-6 [&>[data-tree-toggle]]:shrink-0 [&>[data-tree-toggle]]:place-items-center [&>[data-tree-toggle]]:rounded [&>[data-tree-toggle]]:text-xl [&>[data-tree-toggle]]:leading-none
  [&[aria-expanded][aria-disabled=false]>[data-tree-toggle]:hover]:bg-primary/10
  rtl:[&[aria-expanded=false]>[data-tree-toggle]]:-scale-x-100
  [&>[data-tree-check]]:grid [&>[data-tree-check]]:size-4 [&>[data-tree-check]]:shrink-0 [&>[data-tree-check]]:place-items-center
  [&>[data-tree-check]]:rounded [&>[data-tree-check]]:border [&>[data-tree-check]]:border-muted-foreground [&>[data-tree-check]]:text-xs [&>[data-tree-check]]:leading-none
  [&:not([aria-checked=false])>[data-tree-check]]:border-primary [&:not([aria-checked=false])>[data-tree-check]]:bg-primary [&:not([aria-checked=false])>[data-tree-check]]:text-primary-foreground`;

export function TreeRoot({ className = '', ...props }: TreeRootProps) {
  return <HeadlessTreeRoot {...props} className={`${treeClassName} ${className}`} />;
}

export function TreeItem({ className = '', ...props }: TreeItemProps) {
  return (
    <HeadlessTreeItem
      data-ui-motion="colors"
      {...props}
      className={`${treeItemClassName} ${className}`}
    />
  );
}

export function Tree({ className = '', itemClassName = '', ...props }: TreeProps) {
  return (
    <HeadlessTree
      data-ui-motion="tree"
      {...props}
      className={`${treeClassName} ${className}`}
      itemClassName={`${treeItemClassName} ${itemClassName}`}
    />
  );
}
