'use client';

import { Field } from '@kingne/ui-engine-core';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { useFieldSubscription } from '../use-field';

export type UsePaginationOptions = {
  pageCount: number;
  disabled?: boolean;
} & (
  | { page: number; defaultPage?: never; onPageChange: (page: number) => void }
  | { page?: never; defaultPage?: number; onPageChange?: (page: number) => void }
);

export type PaginationTarget = number | 'previous' | 'next';
export type PaginationItem = number | 'start-ellipsis' | 'end-ellipsis';

// Keep the first and last page visible without allocating an array for the entire collection.
function visiblePages(page: number, count: number): PaginationItem[] {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, 'end-ellipsis', count];
  if (page >= count - 3) {
    return [1, 'start-ellipsis', count - 4, count - 3, count - 2, count - 1, count];
  }
  return [1, 'start-ellipsis', page - 1, page, page + 1, 'end-ellipsis', count];
}

export function usePagination(options: UsePaginationOptions) {
  const { pageCount, page: controlled, defaultPage = 1, disabled = false, onPageChange } = options;
  if (!Number.isSafeInteger(pageCount) || pageCount < 0) {
    throw new RangeError('Pagination pageCount must be a non-negative safe integer');
  }

  const [local] = useState(() => (controlled === undefined ? new Field(defaultPage) : null));
  function read() {
    if (local && controlled === undefined) return local.get();
    if (!local && controlled !== undefined) return controlled;
    throw new Error('usePagination cannot switch between controlled and uncontrolled modes');
  }

  const current = useSyncExternalStore(useFieldSubscription(local), read, read);
  if (!Number.isSafeInteger(current)) {
    throw new RangeError('Pagination page must be a safe integer');
  }

  function clamp(value: number) {
    return Math.min(pageCount, Math.max(1, value));
  }
  const page = clamp(current);

  // Remember the reduced range even if the collection grows again. This is not a user action.
  useEffect(() => {
    if (local && current !== page && local.get() === current) local.set(page);
  }, [local, current, page]);

  function destination(target: PaginationTarget, from: number) {
    if (target === 'previous') return from - 1;
    if (target === 'next') return from + 1;
    return target;
  }

  function available(next: number) {
    return !disabled && Number.isInteger(next) && next >= 1 && next <= pageCount;
  }

  function goTo(target: PaginationTarget) {
    const from = clamp(read());
    const next = destination(target, from);
    if (!available(next) || next === from) return;
    local?.set(next);
    onPageChange?.(next);
  }

  function getButtonAttributes(target: PaginationTarget) {
    return {
      type: 'button',
      disabled: !available(destination(target, page)),
      'aria-current': page > 0 && target === page ? 'page' : undefined,
    } as const;
  }

  return {
    page,
    pageCount,
    disabled,
    items: visiblePages(page, pageCount),
    goTo,
    getButtonAttributes,
  };
}

export type UsePaginationReturn = ReturnType<typeof usePagination>;
