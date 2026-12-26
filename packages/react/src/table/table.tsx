'use client';

import type { ComponentPropsWithRef, Key, ReactNode } from 'react';
import { TableBody } from './table-body';
import { TableHead } from './table-head';
import { type UseTableOptions, useTable } from './use-table';

export type TableProps<Row> = UseTableOptions<Row> &
  Omit<ComponentPropsWithRef<'table'>, 'children' | 'role'> &
  ({ 'aria-label': string } | { 'aria-labelledby': string }) & {
    getRowKey: (row: Row) => Key;
    emptyText?: ReactNode;
    headClassName?: string;
    sortButtonClassName?: string;
    bodyClassName?: string;
  };

export function Table<Row>(props: TableProps<Row>) {
  const table = useTable(props);
  const {
    rows,
    columns,
    sort,
    defaultSort,
    onSortChange,
    disabled,
    getRowKey,
    emptyText,
    headClassName,
    sortButtonClassName,
    bodyClassName,
    ...root
  } = props;
  return (
    <table {...root}>
      <TableHead
        table={table}
        className={headClassName}
        sortButtonClassName={sortButtonClassName}
      />
      <TableBody
        table={table}
        getRowKey={getRowKey}
        emptyText={emptyText}
        className={bodyClassName}
      />
    </table>
  );
}
