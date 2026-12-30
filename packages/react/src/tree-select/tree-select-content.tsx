'use client';

import { type ReactNode, type RefObject, useLayoutEffect, useRef } from 'react';
import { PopoverClose, PopoverContent, type PopoverContentProps } from '../popover';
import { useTextInput } from '../text-input';
import { useTextEvents } from '../text-input/use-text-events';
import { TreeItem, TreeRoot } from '../tree';
import type { UseTreeSelectReturn } from './use-tree-select';

export interface TreeSelectContentOptions {
  label: string;
  searchPlaceholder?: string | undefined;
  emptyText?: ReactNode;
  searchClassName?: string | undefined;
  treeClassName?: string | undefined;
  itemClassName?: string | undefined;
  'data-ui-motion'?: string | undefined;
}

export type TreeSelectContentProps = TreeSelectContentOptions &
  Omit<PopoverContentProps, 'popover' | 'children' | 'aria-label' | 'aria-labelledby'> & {
    picker: UseTreeSelectReturn;
  };

type TreePickerPanelProps = Omit<
  TreeSelectContentProps,
  'picker' | 'itemClassName' | 'treeClassName'
> & {
  picker: Pick<
    UseTreeSelectReturn,
    'tree' | 'popover' | 'query' | 'setQuery' | 'first' | 'last' | 'firstMatch'
  >;
  input: RefObject<HTMLInputElement | null>;
  children: ReactNode;
};

export function TreePickerPanel({
  picker,
  label,
  searchPlaceholder = '搜索节点',
  emptyText = '无匹配节点',
  searchClassName,
  input,
  children,
  onKeyDown,
  ...panel
}: TreePickerPanelProps) {
  const { tree, popover, query, setQuery, first, last, firstMatch } = picker;
  const done = useRef<HTMLButtonElement>(null);
  const search = useTextInput({ value: query, onValueChange: setQuery, readOnly: !popover.open });
  const events = useTextEvents<HTMLInputElement>(search, {});
  const trigger = popover.open ? popover.trigger : null;
  useLayoutEffect(() => {
    if (trigger) input.current?.focus({ preventScroll: true });
  }, [trigger, input]);

  return (
    <PopoverContent
      align="start"
      {...panel}
      aria-label={label}
      popover={popover}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.key !== 'Tab' || event.nativeEvent.isComposing) return;
        // Leave native Tab navigation intact between the search, tree and Done button.
        const atStart = event.target === input.current;
        const atEnd = tree.multiple
          ? event.target === done.current
          : !atStart || first === undefined;
        if (event.shiftKey ? atStart : atEnd) popover.close();
      }}
    >
      <input
        {...search.attributes}
        {...events}
        type="search"
        ref={input}
        aria-label={searchPlaceholder}
        placeholder={searchPlaceholder}
        autoComplete="off"
        className={searchClassName}
        onKeyDown={(event) => {
          if (search.isComposing || event.nativeEvent.isComposing || event.keyCode === 229) {
            if (event.key === 'Escape') event.stopPropagation();
            return;
          }
          if (
            event.defaultPrevented ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey
          )
            return;
          if (event.key === 'Enter') {
            event.preventDefault();
            if (event.repeat) return;
            if (firstMatch !== undefined) tree.select(firstMatch);
            else if (!query.trim() && first !== undefined) tree.focusItem(first);
          }
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const next = event.key === 'ArrowDown' ? first : last;
            if (next !== undefined) tree.focusItem(next);
          }
        }}
      />
      {children}
      {!tree.visibleItems.length && <div role="status">{emptyText}</div>}
      {tree.multiple && (
        <PopoverClose ref={done} popover={popover}>
          完成
        </PopoverClose>
      )}
    </PopoverContent>
  );
}

export function TreeSelectContent(props: TreeSelectContentProps) {
  return <TreePickerList {...props} />;
}

type TreePickerListProps = Omit<TreeSelectContentProps, 'picker'> & {
  picker: TreePickerPanelProps['picker'];
  browseBranches?: boolean;
};

export function TreePickerList({
  picker,
  browseBranches = false,
  treeClassName,
  itemClassName,
  label,
  ...props
}: TreePickerListProps) {
  const input = useRef<HTMLInputElement>(null);
  const { tree, first } = picker;
  return (
    <TreePickerPanel {...props} picker={picker} label={label} input={input}>
      <TreeRoot tree={tree} aria-label={label} className={treeClassName}>
        {tree.visibleItems.map((item) => (
          <TreeItem
            key={item.value}
            tree={tree}
            value={item.value}
            className={itemClassName}
            onClick={(event) => {
              if (
                !browseBranches ||
                !item.children?.length ||
                item.disabled ||
                tree.disabled ||
                event.defaultPrevented ||
                (event.target as Element).hasAttribute('data-tree-check')
              )
                return;
              event.preventDefault();
              event.currentTarget.focus();
              tree.toggleExpanded(item.value);
            }}
            onKeyDown={(event) => {
              if (
                event.defaultPrevented ||
                event.nativeEvent.isComposing ||
                event.altKey ||
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey
              )
                return;
              if (
                browseBranches &&
                item.children?.length &&
                (event.key === 'Enter' || (!tree.multiple && event.key === ' '))
              ) {
                event.preventDefault();
                if (!event.repeat) tree.toggleExpanded(item.value);
              } else if (item.value === first && event.key === 'ArrowUp') {
                event.preventDefault();
                input.current?.focus();
              }
            }}
          >
            {item.label}
          </TreeItem>
        ))}
      </TreeRoot>
    </TreePickerPanel>
  );
}
