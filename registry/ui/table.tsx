'use client';

import './animations.css';

import {
  Table as HeadlessTable,
  TableBody as HeadlessTableBody,
  TableHead as HeadlessTableHead,
  TableSortButton as HeadlessTableSortButton,
  type TableBodyProps,
  type TableHeadProps,
  type TableProps,
  type TableSortButtonProps,
} from '@kingne/ui-engine-react';

const head = `bg-muted text-xs text-muted-foreground [&>tr>th]:h-10 [&>tr>th]:px-3
  [&>tr>th]:text-start [&>tr>th]:font-medium [&>tr>th[aria-sort]]:text-primary`;
const button = `inline-flex min-h-8 items-center gap-1.5 rounded font-medium
  enabled:cursor-pointer enabled:hover:text-primary disabled:cursor-not-allowed disabled:opacity-50
  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`;
const body = `text-sm tabular-nums [&>tr]:border-b [&>tr]:border-border [&>tr:last-child]:border-0
  [&>tr>td]:px-3 [&>tr>td]:py-3 [&>tr>td[data-empty]]:py-8
  [&>tr>td[data-empty]]:text-center [&>tr>td[data-empty]]:text-muted-foreground`;

export function TableSortButton<Row>({ className = '', ...props }: TableSortButtonProps<Row>) {
  return (
    <HeadlessTableSortButton
      data-ui-motion="colors"
      {...props}
      className={`${button} ${className}`}
    />
  );
}

export function TableHead<Row>({
  className = '',
  sortButtonClassName = '',
  ...props
}: TableHeadProps<Row>) {
  return (
    <HeadlessTableHead
      data-ui-motion="table"
      {...props}
      className={`${head} ${className}`}
      sortButtonClassName={`${button} ${sortButtonClassName}`}
    />
  );
}

export function TableBody<Row>({ className = '', ...props }: TableBodyProps<Row>) {
  return <HeadlessTableBody {...props} className={`${body} ${className}`} />;
}

export function Table<Row>({
  className = '',
  headClassName = '',
  bodyClassName = '',
  sortButtonClassName = '',
  ...props
}: TableProps<Row>) {
  return (
    <HeadlessTable
      data-ui-motion="table"
      {...props}
      className={`w-full border-collapse ${className}`}
      headClassName={`${head} ${headClassName}`}
      sortButtonClassName={`${button} ${sortButtonClassName}`}
      bodyClassName={`${body} ${bodyClassName}`}
    />
  );
}
