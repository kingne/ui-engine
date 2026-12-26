'use client';

import { useEffect, useLayoutEffect } from 'react';
import { type UsePopoverOptions, usePopover } from '../popover';
import type { TreeNode, UseTreeOptions } from '../tree';
import { useTreeState } from '../tree/use-tree';
import { useField, useFieldState } from '../use-field';

export type UseTreeSelectOptions = UseTreeOptions &
  UsePopoverOptions & {
    getItemText?: (item: TreeNode) => string;
    filter?: (item: TreeNode, query: string) => boolean;
  };

function itemText({ label, value }: TreeNode) {
  return typeof label === 'string' || typeof label === 'number' ? String(label) : value;
}

// A matching branch includes its subtree. For a matched descendant keep only its path.
function filterTree(items: readonly TreeNode[], matches: (item: TreeNode) => boolean): TreeNode[] {
  const result: TreeNode[] = [];
  for (const item of items) {
    if (matches(item)) result.push(item);
    else if (item.children?.length) {
      const children = filterTree(item.children, matches);
      if (children.length) result.push({ ...item, children });
    }
  }
  return result;
}

export function useTreePickerPopover(options: UsePopoverOptions) {
  const { disabled, open: controlledOpen } = options;
  const popup = usePopover(options);
  const popover =
    disabled && popup.open
      ? {
          ...popup,
          open: false,
          triggerAttributes: { ...popup.triggerAttributes, 'aria-expanded': false },
        }
      : popup;

  // Hide a disabled panel immediately, and do not reopen an uncontrolled one on re-enable.
  useEffect(() => {
    if (disabled && controlledOpen === undefined && popup.open) popup.close();
  }, [disabled, controlledOpen, popup]);

  return popover;
}

export function useTreeSelect(options: UseTreeSelectOptions) {
  const { items, filter, getItemText = itemText } = options;
  const popover = useTreePickerPopover(options);
  const search = useFieldState({ query: '', collapsed: new Set<string>() });
  const { query, collapsed } = useField(search);
  const term = query.trim();
  const lower = term.toLowerCase();
  const matches = new Set<string>();
  function match(item: TreeNode) {
    const matched = filter ? filter(item, term) : getItemText(item).toLowerCase().includes(lower);
    if (matched) matches.add(item.value);
    return matched;
  }

  // Keep manual collapses local to this query. The saved tree expansion is untouched.
  function setResultExpanded(key: string, wanted?: boolean) {
    const current = search.get();
    const isOpen = !current.collapsed.has(key);
    if (wanted === isOpen) return;
    const next = new Set(current.collapsed);
    if (isOpen) next.add(key);
    else next.delete(key);
    search.set({ query: current.query, collapsed: next });
  }

  const results = term
    ? {
        items: filterTree(items, match),
        isExpanded: (key: string) => !collapsed.has(key),
        setExpanded: setResultExpanded,
      }
    : undefined;
  const { tree, getItem, available } = useTreeState(options, results);
  const keys = tree.multiple ? tree.value : tree.value === null ? [] : [tree.value];
  const selected = keys.map(getItem).filter((item) => item !== undefined);
  const enabled = [...available];

  function setQuery(next: string) {
    if (!popover.open || next === search.get().query) return;
    search.set({ query: next, collapsed: new Set() });
  }

  // A controlled parent may reject the close request. Reset only on an actual close.
  useLayoutEffect(() => {
    if (!popover.open && query) search.set({ query: '', collapsed: new Set() });
  }, [popover.open, query, search]);

  function select(key: string) {
    if (!available.has(key)) return;
    tree.select(key);
    if (!tree.multiple) popover.close();
  }

  return {
    tree: { ...tree, select },
    popover,
    open: popover.open,
    value: tree.value,
    selected,
    summary: selected.map(getItemText).join('、'),
    query,
    setQuery,
    select,
    first: enabled[0],
    last: enabled[enabled.length - 1],
    firstMatch: term ? enabled.find((key) => matches.has(key)) : undefined,
  };
}

export type UseTreeSelectReturn = ReturnType<typeof useTreeSelect>;
