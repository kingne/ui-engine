'use client';

import { useMemo } from 'react';

// Moving the highlight or changing selection doesn't change the search results.
export function useFilteredItems<Item extends { label: string }>(
  items: readonly Item[],
  query: string,
  filter?: (item: Item, term: string) => boolean,
) {
  const term = query.trim();
  return useMemo(() => {
    if (!term) return items;
    const lower = term.toLowerCase();
    return items.filter((item) =>
      filter ? filter(item, term) : item.label.toLowerCase().includes(lower),
    );
  }, [items, term, filter]);
}

// Keep all keys in item order. Only enabled keys have a keyboard position.
export function useOptionIndex(
  kind: string,
  items: readonly { value: string; disabled?: boolean }[],
  disabled = false,
) {
  return useMemo(() => {
    const positions = new Map<string, number | undefined>();
    const enabled: string[] = [];
    for (const item of items) {
      const { value } = item;
      if (positions.has(value)) throw new Error(`Duplicate ${kind} value: ${value}`);
      const available = !disabled && !item.disabled;
      positions.set(value, available ? enabled.length : undefined);
      if (available) enabled.push(value);
    }
    return { positions, enabled, isEnabled: (key: string) => positions.get(key) !== undefined };
  }, [items, disabled, kind]);
}
