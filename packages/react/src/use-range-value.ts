'use client';

import { useControllableField } from './use-field';

type Range = readonly [start: string, end: string];

export type RangeValueOptions =
  | { value: Range | null; defaultValue?: never; onValueChange: (next: Range | null) => void }
  | { value?: never; defaultValue?: Range | null; onValueChange?: (next: Range | null) => void };

export function sameRange(a: Range | null, b: Range | null) {
  return a?.[0] === b?.[0] && a?.[1] === b?.[1];
}

// Only the committed pair is shared. Each picker owns its draft and commit order.
export function useRangeValue(
  controlled: Range | null | undefined,
  defaultValue: Range | null,
  owner: string,
) {
  return useControllableField<Range | null>(
    owner,
    controlled,
    () => defaultValue && [...defaultValue],
  );
}
