'use client';

import { Portal, type PortalProps } from '../portal';
import { TreePickerTrigger, type TreeSelectTriggerProps } from '../tree-select/tree-select';
import type { TreeSelectContentOptions } from '../tree-select/tree-select-content';
import { CascaderContent } from './cascader-content';
import { type UseCascaderOptions, type UseCascaderReturn, useCascader } from './use-cascader';

export type CascaderTriggerProps = Omit<TreeSelectTriggerProps, 'picker'> & {
  picker: UseCascaderReturn;
};

export function CascaderTrigger(props: CascaderTriggerProps) {
  return <TreePickerTrigger {...props} />;
}

export type CascaderProps = UseCascaderOptions &
  TreeSelectContentOptions &
  Omit<CascaderTriggerProps, 'picker' | 'children' | 'className'> & {
    triggerClassName?: string;
    className?: string;
    columnClassName?: string;
    container?: PortalProps['container'];
  };

export function Cascader(props: CascaderProps) {
  const picker = useCascader(props);
  const {
    items,
    multiple,
    value,
    defaultValue,
    onValueChange,
    disabled,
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
    columnClassName,
    itemClassName,
    'data-ui-motion': motion,
    ...trigger
  } = props;
  return (
    <>
      <CascaderTrigger {...trigger} label={label} picker={picker} className={triggerClassName} />
      <Portal container={container}>
        <CascaderContent
          picker={picker}
          label={label}
          className={className}
          searchPlaceholder={searchPlaceholder}
          emptyText={emptyText}
          searchClassName={searchClassName}
          treeClassName={treeClassName}
          columnClassName={columnClassName}
          itemClassName={itemClassName}
          data-ui-motion={motion}
        />
      </Portal>
    </>
  );
}
