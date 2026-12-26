'use client';

import { type KeyboardEvent, useLayoutEffect, useRef } from 'react';
import { TreeItem, type TreeNode, TreeRoot } from '../tree';
import { TreePickerPanel, type TreeSelectContentProps } from '../tree-select/tree-select-content';
import type { UseCascaderReturn } from './use-cascader';

export type CascaderContentProps = Omit<TreeSelectContentProps, 'picker'> & {
  picker: UseCascaderReturn;
  columnClassName?: string | undefined;
};

export function CascaderContent({
  picker,
  label,
  treeClassName,
  itemClassName,
  columnClassName,
  searchPlaceholder = '搜索路径',
  ...panel
}: CascaderContentProps) {
  const { tree, columns, getEntry } = picker;
  const input = useRef<HTMLInputElement>(null);
  const pending = useRef<string | null>(null);

  // The next column registers its rows during commit. Focus only after registration.
  useLayoutEffect(() => {
    const key = pending.current;
    pending.current = null;
    if (key !== null && picker.open) tree.focusItem(key);
  });

  function enter(item: TreeNode) {
    const child = item.children?.find((node) => !node.disabled);
    if (tree.isExpanded(item.value)) {
      if (child) tree.focusItem(child.value);
      return;
    }
    pending.current = child?.value ?? null;
    tree.expand(item.value);
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>, item: TreeNode, enabled: TreeNode[]) {
    if (
      event.defaultPrevented ||
      tree.disabled ||
      item.disabled ||
      event.nativeEvent.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;

    const key = event.key;
    const branch = !!item.children?.length;
    if (branch && (key === 'Enter' || (key === ' ' && !tree.multiple))) {
      event.preventDefault();
      if (!event.repeat) enter(item);
      return;
    }
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      event.preventDefault();
      if (picker.query.trim()) return;
      const node = event.currentTarget;
      const dir =
        node.closest('[dir]')?.getAttribute('dir') ??
        node.ownerDocument.defaultView?.getComputedStyle(node).direction;
      const forward = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
      if (key === forward) {
        if (branch) enter(item);
        return;
      }
      const parent = getEntry(item.value).parent;
      if (parent !== null) {
        tree.focusItem(parent);
        tree.collapse(parent);
      }
      return;
    }

    // Keep vertical navigation inside this column. TreeItem handles normal
    // leaf activation and Space on a multiple-selection branch.
    if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key)) return;
    event.preventDefault();
    if (key === 'ArrowUp' && item.value === picker.first) {
      input.current?.focus();
      return;
    }
    const index = enabled.indexOf(item);
    let next: TreeNode | undefined;
    if (key === 'Home') next = enabled[0];
    if (key === 'End') next = enabled[enabled.length - 1];
    if (key === 'ArrowUp') next = enabled[index - 1];
    if (key === 'ArrowDown') next = enabled[index + 1];
    if (next) tree.focusItem(next.value);
  }

  function renderColumn(column: TreeNode[]) {
    const enabled = column.filter((item) => !item.disabled);
    const parent = column[0] && getEntry(column[0].value).parent;
    return (
      <div role="presentation" data-column="" key={parent ?? 'root'} className={columnClassName}>
        {column.map((item) => (
          <TreeItem
            tree={tree}
            key={item.value}
            value={item.value}
            className={itemClassName}
            onFocus={(event) => {
              // Native focus can leave a partially visible column clipped.
              event.currentTarget.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
            }}
            onClick={(event) => {
              if (
                !item.children?.length ||
                item.disabled ||
                tree.disabled ||
                event.defaultPrevented
              )
                return;
              // Only a press on the checkbox delegates branch selection to TreeItem.
              if ((event.target as Element).hasAttribute('data-tree-check')) return;
              event.preventDefault();
              event.currentTarget.focus();
              enter(item);
            }}
            onKeyDown={(event) => handleKey(event, item, enabled)}
          >
            {item.label}
          </TreeItem>
        ))}
      </div>
    );
  }

  return (
    <TreePickerPanel
      {...panel}
      label={label}
      picker={picker}
      input={input}
      searchPlaceholder={searchPlaceholder}
    >
      <TreeRoot
        tree={tree}
        aria-label={label}
        className={treeClassName}
        data-searching={picker.query.trim() ? '' : undefined}
      >
        {columns.map(renderColumn)}
      </TreeRoot>
    </TreePickerPanel>
  );
}
