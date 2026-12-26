'use client';

import { useLayoutEffect } from 'react';
import { type SelectItem, type UseSelectOptions, useSelectState } from '../select/use-select';
import { useField, useFieldState } from '../use-field';

export type ComboboxItem = SelectItem;

export type UseComboboxOptions<Item extends ComboboxItem = ComboboxItem> =
  UseSelectOptions<Item> & {
    id?: string;
    filter?: (item: Item, query: string) => boolean;
  };

export function useCombobox<Item extends ComboboxItem>(options: UseComboboxOptions<Item>) {
  const { items, filter, id } = options;
  // null shows the selected label. An empty string is an edit that shows every option.
  const search = useFieldState<string | null>(null);
  const query = useField(search);
  const term = query?.trim() ?? '';
  const lower = term.toLowerCase();
  const filteredItems = term
    ? items.filter((item) =>
        filter ? filter(item, term) : item.label.toLowerCase().includes(lower),
      )
    : items;
  const select = useSelectState<HTMLInputElement>(options, filteredItems, id);
  const { type, ...attributes } = select.triggerAttributes;

  // A parent can close the list or disable the control without calling close().
  useLayoutEffect(() => {
    if (!select.open && query !== null) search.set(null);
  }, [select.open, query, search]);

  function setQuery(next: string) {
    if (options.disabled) return;
    search.set(next);
    select.show();
  }

  function reset() {
    search.set(null);
    select.reset();
  }

  const inputValue = (select.open ? query : null) ?? select.selected?.label ?? '';
  return {
    value: select.value,
    selected: select.selected,
    open: select.open,
    active: select.active,
    trigger: select.trigger,
    registerTrigger: select.registerTrigger,
    show: select.show,
    close: select.close,
    move: select.move,
    reset,
    choose: select.choose,
    query: query ?? '',
    inputValue,
    filteredItems,
    setQuery,
    inputAttributes: {
      ...attributes,
      'aria-autocomplete': 'list',
      value: inputValue,
    } as const,
    contentAttributes: select.contentAttributes,
    getOptionAttributes: select.getOptionAttributes,
  };
}

export type UseComboboxReturn = ReturnType<typeof useCombobox>;
