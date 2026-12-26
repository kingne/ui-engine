'use client';

import { PopoverTrigger, type PopoverTriggerProps } from '../popover';
import { Portal, type PortalProps } from '../portal';
import { TreeSelectContent, type TreeSelectContentOptions } from './tree-select-content';
import {
  type UseTreeSelectOptions,
  type UseTreeSelectReturn,
  useTreeSelect,
} from './use-tree-select';

export type TreeSelectTriggerProps = Omit<
  PopoverTriggerProps,
  'popover' | 'value' | 'defaultValue'
> & {
  picker: UseTreeSelectReturn;
  label: string;
  placeholder?: string | undefined;
};

export function TreeSelectTrigger(props: TreeSelectTriggerProps) {
  return <TreePickerTrigger {...props} />;
}

type TreePickerTriggerProps = Omit<TreeSelectTriggerProps, 'picker'> & {
  picker: Pick<UseTreeSelectReturn, 'popover' | 'selected' | 'summary'>;
};

export function TreePickerTrigger({
  picker,
  label,
  placeholder = '请选择',
  children,
  onKeyDown,
  ...button
}: TreePickerTriggerProps) {
  const { popover, selected, summary } = picker;
  const text = selected.length ? summary : placeholder;
  return (
    <PopoverTrigger
      aria-label={label}
      aria-description={text}
      {...button}
      popover={popover}
      data-placeholder={selected.length ? undefined : ''}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (
          event.defaultPrevented ||
          event.nativeEvent.isComposing ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey
        )
          return;
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        popover.show();
      }}
    >
      {children ?? <span>{text}</span>}
    </PopoverTrigger>
  );
}

export type TreeSelectProps = UseTreeSelectOptions &
  TreeSelectContentOptions &
  Omit<TreeSelectTriggerProps, 'picker' | 'children' | 'className'> & {
    triggerClassName?: string;
    className?: string;
    container?: PortalProps['container'];
  };

export function TreeSelect(props: TreeSelectProps) {
  const picker = useTreeSelect(props);
  const {
    items,
    multiple,
    value,
    defaultValue,
    onValueChange,
    disabled,
    expanded,
    defaultExpanded,
    onExpandedChange,
    open,
    defaultOpen,
    onOpenChange,
    filter,
    getItemText,
    label,
    triggerClassName,
    container,
    className,
    searchPlaceholder,
    emptyText,
    searchClassName,
    treeClassName,
    itemClassName,
    'data-ui-motion': motion,
    ...trigger
  } = props;
  return (
    <>
      <TreeSelectTrigger {...trigger} label={label} picker={picker} className={triggerClassName} />
      <Portal container={container}>
        <TreeSelectContent
          picker={picker}
          label={label}
          className={className}
          searchPlaceholder={searchPlaceholder}
          emptyText={emptyText}
          searchClassName={searchClassName}
          treeClassName={treeClassName}
          itemClassName={itemClassName}
          data-ui-motion={motion}
        />
      </Portal>
    </>
  );
}
