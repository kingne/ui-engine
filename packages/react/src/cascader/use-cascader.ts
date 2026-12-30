'use client';

import { useLayoutEffect } from 'react';
import type { UsePopoverOptions } from '../popover';
import type { TreeNode, UseTreeOptions } from '../tree';
import { useTreeState } from '../tree/use-tree';
import { useTreePickerPopover } from '../tree-select/use-tree-select';
import { useField, useFieldState } from '../use-field';
import { type CascaderPath, getCascaderData, pathKey } from './cascader-data';

type Selection<Value, Next> =
  | { value: Value; defaultValue?: never; onValueChange: (next: Next) => void }
  | { value?: never; defaultValue?: Value; onValueChange?: (next: Next) => void };

export type UseCascaderOptions = UsePopoverOptions & {
  items: readonly TreeNode[];
  getItemText?: (item: TreeNode) => string;
  filter?: (path: CascaderPath, query: string) => boolean;
} & (
    | ({ multiple?: false } & Selection<CascaderPath | null, string[]>)
    | ({ multiple: true } & Selection<readonly CascaderPath[], string[][]>)
  );

// Translate paths at the boundary. Tree still owns the selection, pruning and
// disabled checks and commits each multi-selection request in a single write.
function treeOptions(
  options: UseCascaderOptions,
  data: ReturnType<typeof getCascaderData>,
): UseTreeOptions {
  const base = { items: data.nodes, disabled: options.disabled ?? false };
  const path = (key: string) => [...data.getEntry(key).path];
  if (options.multiple) {
    const onValueChange = (keys: string[]) => options.onValueChange?.(keys.map(path));
    return options.value === undefined
      ? {
          ...base,
          multiple: true,
          defaultValue: options.defaultValue?.map(pathKey) ?? [],
          onValueChange,
        }
      : { ...base, multiple: true, value: options.value.map(pathKey), onValueChange };
  }
  const onValueChange = (key: string) => options.onValueChange?.(path(key));
  const current = options.value === undefined ? options.defaultValue : options.value;
  const key = current?.length ? pathKey(current) : null;
  const leaf = key !== null && !data.branches.has(key) ? key : null;
  return options.value === undefined
    ? { ...base, defaultValue: leaf, onValueChange }
    : { ...base, value: leaf, onValueChange };
}

export function useCascader(options: UseCascaderOptions) {
  const popover = useTreePickerPopover(options);
  const data = getCascaderData(options.items, options.getItemText);
  const state = treeOptions(options, data);
  const initial = state.value ?? state.defaultValue;
  const initialKey = typeof initial === 'string' ? initial : initial?.[0];
  const branch = useFieldState<string | null>(
    initialKey ? (data.entries.get(initialKey)?.parent ?? null) : null,
  );
  const active = useField(branch);
  const search = useFieldState('');
  const query = useField(search);
  const term = query.trim();

  // There is only one open route. Visiting a sibling drops all deeper columns.
  function branchPath(key: string | null): CascaderPath {
    if (key === null || !data.branches.has(key)) return [];
    const entry = data.getEntry(key);
    return entry.disabled ? [] : entry.path;
  }
  const activePath = branchPath(active);

  function isOnRoute(path: CascaderPath, route: CascaderPath) {
    return path.every((part, index) => route[index] === part);
  }

  function setExpanded(key: string, wanted?: boolean) {
    const entry = data.entries.get(key);
    if (options.disabled || !entry || entry.disabled || !data.branches.has(key)) return;
    const isOpen = isOnRoute(entry.path, branchPath(branch.get()));
    if (wanted === isOpen) return;
    branch.set(isOpen ? entry.parent : key);
  }

  // Search presents flat leaf paths while the original hierarchy retains all selected keys.
  const terms = term.toLowerCase().split(/\s+/);
  const items = term
    ? data.leaves
        .filter((entry) => {
          if (options.filter) return options.filter(entry.path, term);
          const text = entry.text.toLowerCase();
          return terms.every((word) => text.includes(word));
        })
        .map((entry) => ({ value: entry.key, label: entry.text, disabled: entry.disabled }))
    : data.nodes;
  const { tree, available, clearMultiple, resetSelection } = useTreeState(state, {
    items,
    isExpanded: (key) => isOnRoute(data.getEntry(key).path, activePath),
    setExpanded,
  });
  const keys = tree.multiple ? tree.value : tree.value === null ? [] : [tree.value];
  const selected = keys.map(data.getEntry);
  const firstSelected = selected.find((entry) => !entry.disabled);
  const start = firstSelected?.parent ?? null;

  // A rejected close must leave the search and current route intact.
  useLayoutEffect(() => {
    if (!popover.open) {
      search.set('');
      branch.set(start);
    } else if (active !== null && !activePath.length) branch.set(null);
  }, [popover.open, active, activePath.length, branch, search, start]);

  const columns: TreeNode[][] = [];
  for (const node of tree.visibleItems) {
    const level = term ? 0 : data.getEntry(node.value).path.length - 1;
    columns[level] ??= [];
    columns[level].push(node);
  }
  const roots = columns[0]?.filter((node) => available.has(node.value)) ?? [];
  const first = roots[0]?.value;

  function selectKey(key: string) {
    const entry = data.entries.get(key);
    if (options.disabled || !entry || entry.disabled || (term && !available.has(key))) return;
    if (!tree.multiple && data.branches.has(key)) {
      setExpanded(key, true);
      return;
    }
    tree.select(key);
    if (!tree.multiple) popover.close();
  }

  function setQuery(next: string) {
    if (popover.open) search.set(next);
  }

  return {
    tree: { ...tree, select: selectKey },
    popover,
    open: popover.open,
    ...(tree.multiple
      ? ({
          multiple: true,
          value: selected.map((entry) => entry.path),
          clear: clearMultiple,
          reset: resetSelection,
        } as const)
      : ({ multiple: false, value: selected[0]?.path ?? null } as const)),
    selected: selected.map((entry) => entry.item),
    summary: selected.map((entry) => entry.text).join('、'),
    columns,
    activePath,
    query,
    setQuery,
    first,
    last: roots[roots.length - 1]?.value,
    firstMatch: term ? first : undefined,
    browse: (path: CascaderPath) => setExpanded(pathKey(path), true),
    select: (path: CascaderPath) => selectKey(pathKey(path)),
    getEntry: data.getEntry,
  };
}

export type UseCascaderReturn = ReturnType<typeof useCascader>;
