'use client';

import './animations.css';

import {
  Pagination as HeadlessPagination,
  PaginationButton as HeadlessPaginationButton,
  type PaginationButtonProps,
  type PaginationProps,
} from '@kingne/ui-engine-react';

const button = `inline-flex h-8 min-w-8 shrink-0 items-center justify-center rounded-lg px-1.5
  text-sm font-medium tabular-nums enabled:cursor-pointer enabled:hover:bg-muted
  aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground
  aria-[current=page]:enabled:hover:bg-primary focus-visible:outline-2
  focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-45`;

export function PaginationButton({ className = '', ...props }: PaginationButtonProps) {
  return (
    <HeadlessPaginationButton
      data-ui-motion="colors"
      {...props}
      className={`${button} ${className}`}
    />
  );
}

export function Pagination({ className = '', buttonClassName = '', ...props }: PaginationProps) {
  return (
    <HeadlessPagination
      data-ui-motion="pagination"
      {...props}
      className={`@container flex flex-wrap items-center gap-0.5 sm:gap-1 [&>span]:text-muted-foreground ${className}`}
      buttonClassName={`${button} @max-[19rem]:min-w-7 @max-[19rem]:px-1 ${buttonClassName}`}
    />
  );
}
