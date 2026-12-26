'use client';

import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { UseTableReturn } from './use-table';

export type TableSortButtonProps<Row> = Omit<
  ComponentPropsWithRef<'button'>,
  'type' | 'disabled'
> & {
  table: UseTableReturn<Row>;
  column: string;
  children: ReactNode;
};

export function TableSortButton<Row>({
  table,
  column,
  onClick,
  children,
  ...button
}: TableSortButtonProps<Row>) {
  const direction = table.getHeaderAttributes(column)['aria-sort'];
  return (
    <button
      {...button}
      data-sort-button=""
      {...table.getSortButtonAttributes(column)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) table.toggleSort(column);
      }}
    >
      {children}
      <span aria-hidden="true">
        {direction === 'ascending' ? '↑' : direction === 'descending' ? '↓' : '↕'}
      </span>
    </button>
  );
}

export type TableHeadProps<Row> = Omit<ComponentPropsWithRef<'thead'>, 'children'> & {
  table: UseTableReturn<Row>;
  sortButtonClassName?: string | undefined;
};

export function TableHead<Row>({ table, sortButtonClassName, ...head }: TableHeadProps<Row>) {
  return (
    <thead {...head}>
      <tr>
        {table.columns.map((column) => (
          <th key={column.id} {...table.getHeaderAttributes(column.id)}>
            {column.compare ? (
              <TableSortButton table={table} column={column.id} className={sortButtonClassName}>
                {column.header}
              </TableSortButton>
            ) : (
              column.header
            )}
          </th>
        ))}
      </tr>
    </thead>
  );
}
