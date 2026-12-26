'use client';

import type { ComponentPropsWithRef } from 'react';
import { TreeItem } from './tree-item';
import { type UseTreeOptions, type UseTreeReturn, useTree } from './use-tree';

type RootProps = Omit<
  ComponentPropsWithRef<'div'>,
  'role' | 'tabIndex' | 'aria-multiselectable' | 'aria-disabled' | 'defaultValue'
> &
  ({ 'aria-label': string } | { 'aria-labelledby': string });

export type TreeRootProps = RootProps & { tree: UseTreeReturn };

export function TreeRoot({ tree, ...props }: TreeRootProps) {
  return <div {...props} {...tree.attributes} />;
}

export type TreeProps = UseTreeOptions & RootProps & { children?: never; itemClassName?: string };

export function Tree(props: TreeProps) {
  const tree = useTree(props);
  const {
    items,
    disabled,
    multiple,
    value,
    defaultValue,
    onValueChange,
    expanded,
    defaultExpanded,
    onExpandedChange,
    itemClassName,
    ...root
  } = props;
  return (
    <TreeRoot {...root} tree={tree}>
      {tree.visibleItems.map((item) => (
        <TreeItem tree={tree} key={item.value} value={item.value} className={itemClassName}>
          {item.label}
        </TreeItem>
      ))}
    </TreeRoot>
  );
}
