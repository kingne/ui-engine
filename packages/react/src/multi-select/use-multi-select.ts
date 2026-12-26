'use client';

import { useEffect, useLayoutEffect } from 'react';
import {
  type CheckboxGroupOption,
  type UseCheckboxGroupOptions,
  useCheckboxGroup,
} from '../checkbox-group';
import { type UsePopoverOptions, usePopover } from '../popover';
import { useField, useFieldState } from '../use-field';

export interface MultiSelectItem extends CheckboxGroupOption {
  label: string;
}

export type UseMultiSelectOptions<Item extends MultiSelectItem = MultiSelectItem> =
  UseCheckboxGroupOptions<Item> &
    UsePopoverOptions & {
      filter?: (item: Item, query: string) => boolean;
    };

export function useMultiSelect<Item extends MultiSelectItem>(options: UseMultiSelectOptions<Item>) {
  // Only the trigger owns named form fields. Filtering and portals can remove visible inputs.
  const { name, form, items, filter, ...state } = options;
  const group = useCheckboxGroup({ ...state, items });
  const popup = usePopover(options);
  const popover =
    group.disabled && popup.open
      ? {
          ...popup,
          open: false,
          triggerAttributes: { ...popup.triggerAttributes, 'aria-expanded': false },
        }
      : popup;
  // Disabling hides the panel immediately. Drop only uncontrolled visibility so
  // re-enabling the trigger cannot unexpectedly reopen the panel and steal focus.
  const controlledOpen = options.open;
  useEffect(() => {
    if (group.disabled && controlledOpen === undefined && popup.open) popup.close();
  }, [group.disabled, controlledOpen, popup]);

  const search = useFieldState('');
  const query = useField(search);
  const term = query.trim();
  const lower = term.toLowerCase();
  const filteredItems = term
    ? items.filter((item) =>
        filter ? filter(item, term) : item.label.toLowerCase().includes(lower),
      )
    : items;
  const selected = items.filter((item) => group.isChecked(item.value));

  // A controlled parent may decline a close request. Clear the query only after closing.
  useLayoutEffect(() => {
    if (!popover.open && query) search.set('');
  }, [popover.open, query, search]);

  function reset() {
    group.reset();
    search.set('');
    popover.close();
  }

  function setQuery(next: string) {
    if (popover.open) search.set(next);
  }

  return {
    name,
    form,
    group,
    popover,
    value: group.value,
    selected,
    query,
    filteredItems,
    setQuery,
    reset,
  };
}

export type UseMultiSelectReturn = ReturnType<typeof useMultiSelect>;
