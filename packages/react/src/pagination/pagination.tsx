'use client';

import type { ComponentPropsWithRef } from 'react';
import { PaginationButton } from './pagination-button';
import { type UsePaginationOptions, usePagination } from './use-pagination';

export type PaginationProps = UsePaginationOptions &
  Omit<ComponentPropsWithRef<'nav'>, 'children' | 'role'> &
  ({ 'aria-label': string } | { 'aria-labelledby': string }) & {
    buttonClassName?: string;
  };

export function Pagination(props: PaginationProps) {
  const pagination = usePagination(props);
  const { pageCount, page, defaultPage, onPageChange, disabled, buttonClassName, ...nav } = props;
  return (
    <nav {...nav}>
      <PaginationButton pagination={pagination} page="previous" className={buttonClassName} />
      {pagination.items.map((item) =>
        typeof item === 'number' ? (
          <PaginationButton
            key={item}
            pagination={pagination}
            page={item}
            className={buttonClassName}
          />
        ) : (
          <span key={item} aria-hidden="true">
            …
          </span>
        ),
      )}
      <PaginationButton pagination={pagination} page="next" className={buttonClassName} />
    </nav>
  );
}
