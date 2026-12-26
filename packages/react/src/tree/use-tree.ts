'use client';

import { Field } from '@kingne/ui-engine-core';
import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useFieldSubscription } from '../use-field';
import { getTreeState, type TreeNode } from './tree-state';

type Selection<T, Next> =
  | { value: T; defaultValue?: never; onValueChange: (next: Next) => void }
  | { value?: never; defaultValue?: T; onValueChange?: (next: Next) => void };

export type UseTreeOptions = {
  items: readonly TreeNode[];
  disabled?: boolean;
} & (
  | ({ multiple?: false } & Selection<string | null, string>)
  | ({ multiple: true } & Selection<readonly string[], string[]>)
) &
  (
    | {
        expanded: readonly string[];
        defaultExpanded?: never;
        onExpandedChange: (next: string[]) => void;
      }
    | {
        expanded?: never;
        defaultExpanded?: readonly string[];
        onExpandedChange?: (next: string[]) => void;
      }
  );

type TreeValue = string | null | readonly string[];

function useTreeField<T extends TreeValue>(controlled: T | undefined, initial: () => T) {
  const [field] = useState(() => (controlled === undefined ? new Field<T>(initial()) : null));
  const subscribe = useFieldSubscription(field);

  function read() {
    if (field && controlled === undefined) return field.get();
    if (!field && controlled !== undefined) return controlled;
    throw new Error(
      'useTree cannot switch between controlled and uncontrolled modes while mounted',
    );
  }

  const current = useSyncExternalStore(subscribe, read, read);
  return { field, current, read };
}

interface TreeView {
  items: readonly TreeNode[];
  isExpanded: (key: string) => boolean;
  setExpanded: (key: string, wanted?: boolean) => void;
}

export function useTree(options: UseTreeOptions) {
  return useTreeState(options).tree;
}

export function useTreeState(options: UseTreeOptions, view?: TreeView) {
  const { items, disabled = false, multiple = false } = options;
  const [initialMultiple] = useState(multiple);
  if (initialMultiple !== multiple)
    throw new Error('useTree cannot switch selection modes while mounted');
  const selection = useTreeField<TreeValue>(options.value, () =>
    options.multiple ? [...(options.defaultValue ?? [])] : (options.defaultValue ?? null),
  );
  const expansion = useTreeField<readonly string[]>(options.expanded, () => [
    ...(options.defaultExpanded ?? []),
  ]);
  const open = new Set(expansion.current);
  const current = selection.current;
  const requested: readonly string[] = Array.isArray(current) ? current : [];
  const isExpanded = view?.isExpanded ?? ((key: string) => open.has(key));
  const full = getTreeState(items, isExpanded, new Set(requested));
  const { branches, leaves, checked } = full;
  const expanded = branches.filter((key) => open.has(key));
  const single = typeof current === 'string' && full.nodes.has(current) ? current : null;

  // A different expansion policy can reuse the full tree. Only filtered items
  // need distinct navigation, check states and cascade targets.
  const displayed =
    view && view.items !== items ? getTreeState(view.items, isExpanded, new Set(checked)) : full;
  const { nodes, visible, selectable } = displayed;

  // Forget removed keys and normalize initial branch selections before the next interaction.
  useLayoutEffect(() => {
    if (expansion.field && expansion.current.length !== expanded.length)
      expansion.field.set([...expanded]);
    if (!selection.field) return;
    if (multiple) {
      if (requested.length !== checked.length || requested.some((key, i) => checked[i] !== key)) {
        selection.field.set([...checked]);
      }
    } else if (current !== single) selection.field.set(single);
  });

  function select(key: string) {
    const row = nodes.get(key);
    if (disabled || !row || row.disabled) return;
    if (!options.multiple) {
      if (selection.read() === key) return;
      selection.field?.set(key);
      options.onValueChange?.(key);
      return;
    }

    const targets = selectable.slice(row.start, row.end);
    if (!targets.length) return;
    // The rendered snapshot resolves branch shorthand. A later local write already contains leaves.
    const latest = selection.read();
    const next = new Set<string>(latest !== current && Array.isArray(latest) ? latest : checked);
    const clear = targets.every((leaf) => next.has(leaf));
    for (const leaf of targets) {
      if (clear) next.delete(leaf);
      else next.add(leaf);
    }
    const ordered = leaves.filter((leaf) => next.has(leaf));
    selection.field?.set(ordered);
    options.onValueChange?.([...ordered]);
  }

  function setExpanded(key: string, wanted?: boolean) {
    const row = nodes.get(key);
    if (disabled || row?.expanded === undefined || row.disabled) return;
    if (view) return view.setExpanded(key, wanted);
    const next = new Set(expansion.read());
    const isOpen = next.has(key);
    if (wanted === isOpen) return;
    if (isOpen) next.delete(key);
    else next.add(key);
    const ordered = branches.filter((branch) => next.has(branch));
    expansion.field?.set(ordered);
    options.onExpandedChange?.([...ordered]);
  }

  const enabled = disabled ? [] : visible.filter((row) => !row.disabled);
  const [cursor, setCursor] = useState<string | null>(null);
  const available = new Set(enabled.map((row) => row.item.value));
  let tabStop = cursor;
  while (tabStop !== null && !available.has(tabStop)) tabStop = nodes.get(tabStop)?.parent ?? null;
  if (tabStop === null) {
    const selected = enabled.find((row) =>
      multiple ? row.checked === true : row.item.value === single,
    );
    tabStop = (selected ?? enabled[0])?.item.value ?? null;
  }

  const elements = useRef(new Map<string, HTMLDivElement>());
  const restoreFocus = useRef(false);
  const registerItem = useCallback((key: string, element: HTMLDivElement) => {
    elements.current.set(key, element);
    return () => {
      if (element.ownerDocument.activeElement === element) restoreFocus.current = true;
      elements.current.delete(key);
    };
  }, []);

  function focusItem(key: string) {
    if (available.has(key)) elements.current.get(key)?.focus();
  }

  // An externally collapsed or disabled branch can remove the focused row before paint.
  useLayoutEffect(() => {
    const previous = cursor === null ? undefined : elements.current.get(cursor);
    const invalid = cursor !== null && cursor !== tabStop;
    const move =
      restoreFocus.current ||
      (invalid && previous && previous.ownerDocument.activeElement === previous);
    restoreFocus.current = false;
    if (invalid) setCursor(tabStop);
    if (!move) return;
    if (tabStop === null) previous?.blur();
    else elements.current.get(tabStop)?.focus();
  });

  function targetForKey(from: string, key: string) {
    const index = enabled.findIndex((row) => row.item.value === from);
    const row = enabled[index];
    if (!row) return;
    if (key === 'Home') return enabled[0]?.item.value;
    if (key === 'End') return enabled[enabled.length - 1]?.item.value;
    if (key === 'ArrowUp') return enabled[index - 1]?.item.value;
    if (key === 'ArrowDown') return enabled[index + 1]?.item.value;
    if (key === 'ArrowLeft') return row.parent ?? undefined;
    if (key === 'ArrowRight') {
      const next = enabled[index + 1];
      if (next?.parent === from) return next.item.value;
    }
  }

  function getItemAttributes(key: string) {
    const row = nodes.get(key);
    if (!row) throw new Error(`Unknown tree value: ${key}`);
    return {
      role: 'treeitem',
      tabIndex: tabStop === key ? 0 : -1,
      'aria-level': row.level,
      'aria-posinset': row.position,
      'aria-setsize': row.setSize,
      'aria-disabled': disabled || row.disabled,
      'aria-expanded': row.expanded,
      'aria-selected': multiple ? undefined : single === key,
      'aria-checked': multiple
        ? row.checked === 'indeterminate'
          ? 'mixed'
          : row.checked
        : undefined,
    } as const;
  }

  const tree = {
    ...(multiple
      ? ({ multiple: true, value: checked } as const)
      : ({ multiple: false, value: single } as const)),
    disabled,
    expanded: view ? displayed.branches.filter(isExpanded) : expanded,
    visibleItems: visible.map((row) => row.item),
    select,
    expand: (key: string) => setExpanded(key, true),
    collapse: (key: string) => setExpanded(key, false),
    toggleExpanded: (key: string) => setExpanded(key),
    isExpanded: (key: string) => nodes.get(key)?.expanded === true,
    getChecked: (key: string) => nodes.get(key)?.checked ?? false,
    attributes: {
      role: 'tree',
      'aria-multiselectable': multiple,
      'aria-disabled': disabled,
    } as const,
    getItemAttributes,
    targetForKey,
    registerItem,
    focusItem,
    setCursor,
  };
  return {
    tree,
    getItem: (key: string) => full.nodes.get(key)?.item,
    available,
  };
}

export type UseTreeReturn = ReturnType<typeof useTree>;
