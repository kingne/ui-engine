'use client';

import type { ComponentPropsWithRef, MouseEventHandler } from 'react';
import type { UseTagsInputReturn } from './use-tags-input';

export type TagsInputItemProps = ComponentPropsWithRef<'span'> & {
  tags: UseTagsInputReturn;
  value: string;
  removeLabel?: string;
  onRemoveClick?: MouseEventHandler<HTMLButtonElement>;
};

export function TagsInputItem({
  tags,
  value,
  removeLabel,
  onRemoveClick,
  children,
  ...item
}: TagsInputItemProps) {
  return (
    <span {...item} data-tag="">
      {children ?? value}
      {!tags.readOnly && (
        <button
          type="button"
          disabled={tags.disabled}
          aria-label={removeLabel ?? `删除 ${value}`}
          onClick={(event) => {
            onRemoveClick?.(event);
            if (event.defaultPrevented) return;
            tags.inputRef.current?.focus({ preventScroll: true });
            tags.remove(value);
          }}
        >
          ×
        </button>
      )}
    </span>
  );
}
