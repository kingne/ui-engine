'use client';

import {
  type ComponentPropsWithRef,
  type CSSProperties,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from 'react';
import type { UseTreeReturn } from './use-tree';

export type TreeItemProps = Omit<
  ComponentPropsWithRef<'div'>,
  | 'role'
  | 'tabIndex'
  | 'aria-level'
  | 'aria-posinset'
  | 'aria-setsize'
  | 'aria-disabled'
  | 'aria-expanded'
  | 'aria-selected'
  | 'aria-checked'
> & { tree: UseTreeReturn; value: string };

export function TreeItem({
  tree,
  value,
  children,
  ref,
  style,
  onClick,
  onFocus,
  onKeyDown,
  onMouseDown,
  ...props
}: TreeItemProps) {
  const element = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLSpanElement>(null);
  const { registerItem } = tree;
  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(ref, () => element.current, []);
  useLayoutEffect(() => {
    if (element.current) return registerItem(value, element.current);
  }, [registerItem, value]);

  const attributes = tree.getItemAttributes(value);
  const expanded = attributes['aria-expanded'];
  const checked = attributes['aria-checked'];
  const disabled = attributes['aria-disabled'];

  return (
    <div
      {...props}
      {...attributes}
      role="treeitem"
      tabIndex={attributes.tabIndex}
      ref={element}
      style={{ '--tree-depth': attributes['aria-level'] - 1, ...style } as CSSProperties}
      onFocus={(event) => {
        if (!disabled) tree.setCursor(value);
        onFocus?.(event);
      }}
      onMouseDown={(event) => {
        onMouseDown?.(event);
        if (disabled) event.preventDefault();
      }}
      onClick={(event) => {
        onClick?.(event);
        if (disabled || event.defaultPrevented) return;
        event.currentTarget.focus();
        if (toggle.current?.contains(event.target as Node)) tree.toggleExpanded(value);
        else tree.select(value);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (
          disabled ||
          event.defaultPrevented ||
          event.nativeEvent.isComposing ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey
        )
          return;
        let key = event.key;
        if (key === ' ' || key === 'Enter') {
          event.preventDefault();
          if (!event.repeat) tree.select(value);
          return;
        }
        if (key === 'ArrowLeft' || key === 'ArrowRight') {
          const node = event.currentTarget;
          const direction =
            node.closest('[dir]')?.getAttribute('dir') ??
            node.ownerDocument.defaultView?.getComputedStyle(node).direction;
          if (direction === 'rtl') key = key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
        }
        if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key))
          return;
        event.preventDefault();
        if (key === 'ArrowRight' && expanded === false) tree.expand(value);
        else if (key === 'ArrowLeft' && expanded) tree.collapse(value);
        else {
          const next = tree.targetForKey(value, key);
          if (next !== undefined) tree.focusItem(next);
        }
      }}
    >
      <span data-tree-toggle="" aria-hidden="true" ref={expanded === undefined ? null : toggle}>
        {expanded === undefined ? null : expanded ? '▾' : '▸'}
      </span>
      {tree.multiple && (
        <span data-tree-check="" aria-hidden="true">
          {checked === 'mixed' ? '−' : checked ? '✓' : null}
        </span>
      )}
      {children}
    </div>
  );
}
