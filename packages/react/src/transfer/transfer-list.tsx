'use client';

import { type FocusEvent, useId, useLayoutEffect, useRef } from 'react';
import {
  CheckboxGroupAll,
  CheckboxGroupItem,
  CheckboxGroupRoot,
  type CheckboxGroupRootProps,
} from '../checkbox-group';
import { TextInput } from '../text-input';
import type { TransferSide, UseTransferReturn } from './use-transfer';

export type TransferListProps = Omit<CheckboxGroupRootProps, 'group' | 'children' | 'legend'> & {
  transfer: UseTransferReturn;
  side: TransferSide;
  legend?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  searchClassName?: string;
  checkboxClassName?: string;
  'data-ui-motion'?: string | undefined;
};

export function TransferList({
  transfer,
  side,
  legend = side === 'source' ? '可选项' : '已选项',
  searchPlaceholder = '搜索',
  emptyText = '暂无选项',
  searchClassName,
  checkboxClassName,
  'data-ui-motion': motion,
  onKeyDown,
  ...props
}: TransferListProps) {
  const { group, items, total, query, setQuery, searchRef } = transfer[side];
  const id = useId();
  const rows = useRef(new Map<string, HTMLInputElement>());
  const enabled = items.filter((item) => !item.disabled);
  const focused = useRef<{ node: HTMLInputElement; index: number } | null>(null);

  function forgetFocus(event: FocusEvent<HTMLInputElement>) {
    if (event.relatedTarget || (event.currentTarget.isConnected && !event.currentTarget.disabled)) {
      focused.current = null;
    }
  }

  // A controlled move can be declined or deferred. Restore focus only if the row actually left.
  useLayoutEffect(() => {
    const previous = focused.current;
    if (!previous || (previous.node.isConnected && !previous.node.disabled)) return;
    focused.current = null;
    const doc = previous.node.ownerDocument;
    if (doc.activeElement !== doc.body && doc.activeElement !== previous.node) return;
    const next = enabled[Math.min(previous.index, enabled.length - 1)];
    if (next) rows.current.get(next.value)?.focus();
    else searchRef.current?.focus();
  });

  return (
    <CheckboxGroupRoot
      {...props}
      group={group}
      data-side={side}
      legend={
        <>
          {legend} <span aria-live="polite">{total}</span>
        </>
      }
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (
          event.defaultPrevented ||
          group.disabled ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.nativeEvent.isComposing ||
          event.keyCode === 229 ||
          searchRef.current?.hasAttribute('data-composing')
        ) {
          return;
        }

        const searching = event.target === searchRef.current;
        if (event.key === 'Enter') {
          event.preventDefault();
          if (!searching && !event.repeat) transfer.move(side === 'source' ? 'target' : 'source');
          return;
        }
        if (searching && event.key === 'Escape' && query) {
          event.preventDefault();
          setQuery('');
          return;
        }
        if (searching && event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        let next: number;
        if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = enabled.length - 1;
        else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          const index = enabled.findIndex((item) => rows.current.get(item.value) === event.target);
          if (event.key === 'ArrowDown') next = index + 1;
          else next = index < 0 ? enabled.length - 1 : index - 1;
        } else return;

        event.preventDefault();
        if (next < 0) searchRef.current?.focus();
        const item = enabled[next];
        if (item) rows.current.get(item.value)?.focus();
      }}
    >
      <TextInput
        ref={searchRef}
        aria-label={`搜索${legend}`}
        placeholder={searchPlaceholder}
        value={query}
        onValueChange={setQuery}
        disabled={group.disabled}
        className={searchClassName}
        data-ui-motion={motion}
      />
      <label htmlFor={`${id}-all`}>
        <CheckboxGroupAll
          id={`${id}-all`}
          group={group}
          onFocus={(event) => {
            focused.current = { node: event.currentTarget, index: 0 };
          }}
          onBlur={forgetFocus}
          className={checkboxClassName}
          data-ui-motion={motion}
        />
        全选
        <span>
          {group.value.length} / {enabled.length}
        </span>
      </label>
      <div data-items="">
        {items.length === 0 && <p role="status">{emptyText}</p>}
        {items.map((item) => {
          const inputId = `${id}-item-${encodeURIComponent(item.value)}`;
          return (
            <label key={item.value} htmlFor={inputId}>
              <CheckboxGroupItem
                id={inputId}
                group={group}
                value={item.value}
                ref={(node) => {
                  if (node) rows.current.set(item.value, node);
                  else rows.current.delete(item.value);
                }}
                onFocus={(event) => {
                  focused.current = { node: event.currentTarget, index: enabled.indexOf(item) };
                }}
                onBlur={forgetFocus}
                className={checkboxClassName}
                data-ui-motion={motion}
              />
              <span>{item.label}</span>
            </label>
          );
        })}
      </div>
    </CheckboxGroupRoot>
  );
}
