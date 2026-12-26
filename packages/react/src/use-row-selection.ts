'use client';

import {
  type CheckboxSelectionOptions,
  useCheckboxGroupState,
} from './checkbox-group/use-checkbox-group';

export type UseRowSelectionOptions<Row> = CheckboxSelectionOptions & {
  /** Only rows on the current page participate in select all. */
  rows: readonly Row[];
  getRowKey: (row: Row) => string;
  isRowDisabled?: (row: Row) => boolean;
};

export function useRowSelection<Row>(options: UseRowSelectionOptions<Row>) {
  const { rows, getRowKey, isRowDisabled, ...selection } = options;
  const items = rows.map((row) => ({
    value: getRowKey(row),
    disabled: isRowDisabled?.(row) ?? false,
  }));
  const { group: page, selected } = useCheckboxGroupState({ ...selection, items }, 'page');

  return {
    value: [...selected],
    isSelected: (key: string) => selected.has(key),
    page,
    reset: page.reset,
  };
}

export type UseRowSelectionReturn = ReturnType<typeof useRowSelection>;
