'use client';

import type { ComponentPropsWithRef, Key, ReactNode } from 'react';
import type { UseTableReturn } from './use-table';

export type TableBodyProps<Row> = Omit<ComponentPropsWithRef<'tbody'>, 'children'> & {
  table: UseTableReturn<Row>;
  rows?: readonly Row[];
  getRowKey: (row: Row) => Key;
  emptyText?: ReactNode;
};

export function TableBody<Row>({
  table,
  rows = table.rows,
  getRowKey,
  emptyText = '暂无数据',
  ...body
}: TableBodyProps<Row>) {
  return (
    <tbody {...body}>
      {rows.map((row) => (
        <tr key={getRowKey(row)}>
          {table.columns.map((column) => (
            <td key={column.id}>{column.cell(row)}</td>
          ))}
        </tr>
      ))}
      {rows.length === 0 && (
        <tr>
          <td colSpan={table.columns.length} data-empty="">
            {emptyText}
          </td>
        </tr>
      )}
    </tbody>
  );
}
