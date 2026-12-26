'use client';

import { Field } from '@kingne/ui-engine-core';
import { useState, useSyncExternalStore } from 'react';
import { useFieldSubscription } from './use-field';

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
  const [local] = useState(() => {
    if (controlled !== undefined) return null;
    const initial: Range | null = defaultValue && [...defaultValue];
    return { initial, field: new Field(initial) };
  });
  const subscribe = useFieldSubscription(local?.field ?? null);
  function read() {
    if (local && controlled === undefined) return local.field.get();
    if (!local && controlled !== undefined) return controlled;
    throw new Error(
      `${owner} cannot switch between controlled and uncontrolled modes while mounted`,
    );
  }
  const value = useSyncExternalStore(subscribe, read, read);
  return { value, read, local };
}
