'use client';

import { MultiSelectContent, type MultiSelectPanelProps } from './multi-select-content';
import { MultiSelectTrigger, type MultiSelectTriggerProps } from './multi-select-trigger';
import {
  type MultiSelectItem,
  type UseMultiSelectOptions,
  useMultiSelect,
} from './use-multi-select';

export type MultiSelectProps<Item extends MultiSelectItem = MultiSelectItem> =
  UseMultiSelectOptions<Item> &
    Omit<MultiSelectTriggerProps, 'multiSelect' | 'children'> &
    ({ 'aria-label': string } | { 'aria-labelledby': string }) & {
      contentProps?: MultiSelectPanelProps;
    };

export function MultiSelect<Item extends MultiSelectItem>(props: MultiSelectProps<Item>) {
  const multiSelect = useMultiSelect(props);
  const {
    items,
    value,
    defaultValue,
    onValueChange,
    disabled,
    form,
    name,
    open,
    defaultOpen,
    onOpenChange,
    filter,
    contentProps,
    ...trigger
  } = props;
  const label =
    trigger['aria-label'] !== undefined
      ? { 'aria-label': trigger['aria-label'] }
      : { 'aria-labelledby': trigger['aria-labelledby'] as string };
  return (
    <>
      <MultiSelectTrigger multiSelect={multiSelect} {...trigger} />
      <MultiSelectContent multiSelect={multiSelect} {...contentProps} {...label} />
    </>
  );
}
