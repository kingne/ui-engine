'use client';

import { useLayoutEffect, useRef } from 'react';
import {
  type CheckboxGroupOption,
  type CheckboxValueOptions,
  useCheckboxGroupState,
} from '../checkbox-group/use-checkbox-group';
import { useField, useFieldState } from '../use-field';

export type TransferSide = 'source' | 'target';

export interface TransferItem extends CheckboxGroupOption {
  label: string;
}

export type UseTransferOptions<Item extends TransferItem = TransferItem> = CheckboxValueOptions & {
  items: readonly Item[];
  disabled?: boolean;
  filter?: (item: Item, query: string) => boolean;
};

function useTransferSide<Item extends TransferItem>(
  options: UseTransferOptions<Item>,
  side: TransferSide,
  assigned: { selected: ReadonlySet<string>; read: () => readonly string[] },
) {
  const { items, disabled = false, filter } = options;
  const searchRef = useRef<HTMLInputElement>(null);
  const search = useFieldState('');
  const query = useField(search);

  function members(keys: ReadonlySet<string>) {
    return items.filter((item) => keys.has(item.value) === (side === 'target'));
  }

  function matches(rows: Item[], text: string) {
    const term = text.trim();
    if (!term) return rows;
    const lower = term.toLowerCase();
    return rows.filter((item) =>
      filter ? filter(item, term) : item.label.toLowerCase().includes(lower),
    );
  }

  const rows = members(assigned.selected);
  const visible = matches(rows, query);

  // A hook consumer can filter, check and move in the same event.
  function readEnabledKeys() {
    const current = members(new Set(assigned.read()));
    const shown = matches(current, search.get());
    return new Set(shown.filter((item) => !item.disabled).map((item) => item.value));
  }

  const checks = useCheckboxGroupState({ items: visible, disabled }, 'page', readEnabledKeys);
  const { group } = checks;

  useLayoutEffect(() => {
    // Only accepted moves, deletions and new locks invalidate checks. A search never does.
    const current = checks.read();
    if (!current.length) return;
    const allowed = new Set(rows.filter((item) => !item.disabled).map((item) => item.value));
    const next = new Set(current.filter((key) => allowed.has(key)));
    if (next.size !== current.length) checks.commit(next);
  }, [rows, checks]);

  function setQuery(next: string) {
    if (!disabled) search.set(next);
  }

  function checkedKeys() {
    const enabled = readEnabledKeys();
    return checks.read().filter((key) => enabled.has(key));
  }

  return {
    list: {
      items: visible,
      total: rows.length,
      query,
      setQuery,
      searchRef,
      group,
      canMove: !disabled && group.allChecked !== false,
    },
    checkedKeys,
  };
}

export function useTransfer<Item extends TransferItem>(options: UseTransferOptions<Item>) {
  const { disabled = false } = options;
  const assigned = useCheckboxGroupState(options, 'complete');
  const source = useTransferSide(options, 'source', assigned);
  const target = useTransferSide(options, 'target', assigned);

  function move(to: TransferSide) {
    if (disabled) return;
    const from = to === 'target' ? source : target;
    const keys = from.checkedKeys();
    if (!keys.length) return;

    const next = new Set(assigned.read());
    for (const key of keys) {
      if (to === 'target') next.add(key);
      else next.delete(key);
    }
    // Clear this page before notifying. A controlled parent may still decline the move.
    if (options.value === undefined) from.list.group.clearAll();
    assigned.commit(next);
  }

  return { value: assigned.group.value, disabled, source: source.list, target: target.list, move };
}

export type UseTransferReturn<Item extends TransferItem = TransferItem> = ReturnType<
  typeof useTransfer<Item>
>;
