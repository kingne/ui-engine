'use client';

import { Field } from '@kingne/ui-engine-core';
import { type ReactNode, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useFieldSubscription } from '../use-field';

export interface TableColumn<Row> {
  id: string;
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  compare?: (a: Row, b: Row) => number;
}

export interface TableSort {
  readonly column: string;
  readonly direction: 'ascending' | 'descending';
}

export type UseTableOptions<Row> = {
  rows: readonly Row[];
  columns: readonly TableColumn<Row>[];
  disabled?: boolean;
} & (
  | { sort: TableSort | null; defaultSort?: never; onSortChange: (sort: TableSort | null) => void }
  | {
      sort?: never;
      defaultSort?: TableSort | null;
      onSortChange?: (sort: TableSort | null) => void;
    }
);

export function useTable<Row>(options: UseTableOptions<Row>) {
  const {
    rows,
    columns,
    sort: controlled,
    defaultSort = null,
    onSortChange,
    disabled = false,
  } = options;
  const byId = new Map<string, TableColumn<Row>>();
  for (const column of columns) {
    if (byId.has(column.id)) throw new Error(`Duplicate table column: ${column.id}`);
    byId.set(column.id, column);
  }

  const [local] = useState(() =>
    controlled === undefined ? new Field<TableSort | null>(defaultSort) : null,
  );
  function read() {
    if (local && controlled === undefined) return local.get();
    if (!local && controlled !== undefined) return controlled;
    throw new Error('useTable cannot switch between controlled and uncontrolled modes');
  }

  const current = useSyncExternalStore(useFieldSubscription(local), read, read);
  const compare = current ? byId.get(current.column)?.compare : undefined;
  const sort = compare ? current : null;
  const direction = sort?.direction;
  const sortedRows = useMemo(() => {
    if (!compare) return rows;
    const ordered = [...rows];
    // Swap the comparison arguments so tied rows keep their original order.
    return ordered.sort(direction === 'descending' ? (a, b) => compare(b, a) : compare);
  }, [rows, compare, direction]);

  // A removed column must not revive a stale local sort when it is added again.
  useEffect(() => {
    if (local && current && !sort && local.get() === current) local.set(null);
  }, [local, current, sort]);

  function toggleSort(column: string) {
    if (disabled || !byId.get(column)?.compare) return;
    const previous = read();
    let next: TableSort | null = null;
    if (previous?.column !== column) next = { column, direction: 'ascending' };
    else if (previous.direction === 'ascending') next = { column, direction: 'descending' };
    local?.set(next);
    onSortChange?.(next);
  }

  function getHeaderAttributes(column: string) {
    return {
      scope: 'col',
      'aria-sort': sort?.column === column ? sort.direction : undefined,
    } as const;
  }

  function getSortButtonAttributes(column: string) {
    return { type: 'button', disabled: disabled || !byId.get(column)?.compare } as const;
  }

  return {
    rows: sortedRows,
    columns,
    sort,
    disabled,
    toggleSort,
    getHeaderAttributes,
    getSortButtonAttributes,
  };
}

export type UseTableReturn<Row> = ReturnType<typeof useTable<Row>>;
