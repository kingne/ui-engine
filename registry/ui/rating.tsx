'use client';

import './animations.css';

import {
  RatingItem as HeadlessItem,
  Rating as HeadlessRating,
  type RatingItemProps,
  type RatingProps,
} from '@kingne/ui-engine-react';

const item = `relative inline-grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-[1.65rem] leading-none text-muted-foreground/40
 data-filled:text-amber-500 has-disabled:cursor-not-allowed has-disabled:opacity-50 has-focus-visible:outline-2 has-focus-visible:outline-primary
 [&>span]:pointer-events-none [&>span]:select-none has-enabled:hover:bg-muted forced-colors:data-filled:outline`;

export function RatingItem({ className = '', inputClassName = '', ...props }: RatingItemProps) {
  return (
    <HeadlessItem
      data-ui-motion="colors"
      {...props}
      className={`${item} ${className}`}
      inputClassName={`sr-only ${inputClassName}`}
    />
  );
}
export function Rating({
  className = '',
  itemClassName = '',
  inputClassName = '',
  ...props
}: RatingProps) {
  return (
    <HeadlessRating
      data-ui-motion="colors"
      {...props}
      className={`flex min-w-0 flex-wrap gap-1 text-sm [&>legend]:mb-2 [&>legend]:font-medium ${className}`}
      itemClassName={`${item} ${itemClassName}`}
      inputClassName={`sr-only ${inputClassName}`}
    />
  );
}
