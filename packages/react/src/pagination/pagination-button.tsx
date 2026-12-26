'use client';

import type { ComponentPropsWithRef } from 'react';
import type { PaginationTarget, UsePaginationReturn } from './use-pagination';

export type PaginationButtonProps = Omit<
  ComponentPropsWithRef<'button'>,
  'type' | 'disabled' | 'aria-current'
> & {
  pagination: UsePaginationReturn;
  page: PaginationTarget;
};

export function PaginationButton({
  pagination,
  page,
  children,
  onClick,
  ...button
}: PaginationButtonProps) {
  const label = page === 'previous' ? '上一页' : page === 'next' ? '下一页' : `第 ${page} 页`;
  return (
    <button
      aria-label={label}
      {...button}
      {...pagination.getButtonAttributes(page)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) pagination.goTo(page);
      }}
    >
      {children ?? (page === 'previous' ? '‹' : page === 'next' ? '›' : page)}
    </button>
  );
}
