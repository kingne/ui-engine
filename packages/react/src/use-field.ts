'use client';

import { Field, type ReadableField } from '@kingne/ui-engine-core';
import { useCallback, useState, useSyncExternalStore } from 'react';

export function useFieldState<T>(initial: T): Field<T> {
  const [field] = useState(() => new Field(initial));
  return field;
}

function noop() {}

export function useFieldSubscription<T>(field: ReadableField<T> | null) {
  return useCallback(
    (notify: () => void) => {
      if (field === null) return noop;
      return field.subscribe(() => {
        notify();
      });
    },
    [field],
  );
}

export function useField<T>(field: ReadableField<T>, getServerSnapshot?: () => T): T {
  const subscribe = useFieldSubscription(field);
  const read = () => field.get();
  return useSyncExternalStore(subscribe, read, getServerSnapshot ?? read);
}
