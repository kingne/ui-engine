'use client';

import { Field, type ReadableField } from '@kingne/ui-engine-core';
import { useMemo, useState, useSyncExternalStore } from 'react';

export function useFieldState<T>(initial: T): Field<T> {
  const [field] = useState(() => new Field(initial));
  return field;
}

function bindField<T>(field: ReadableField<T>) {
  return {
    read: () => field.get(),
    subscribe(notify: () => void) {
      return field.subscribe(() => {
        notify();
      });
    },
  };
}

export function useField<T>(field: ReadableField<T>, getServerSnapshot?: () => T): T {
  const { subscribe, read } = useMemo(() => bindField(field), [field]);
  return useSyncExternalStore(subscribe, read, getServerSnapshot ?? read);
}

function skipSubscription() {
  return () => {};
}

// Internal ownership only. Each action decides when to write and call the parent.
export function useControllableField<T>(
  owner: string,
  controlled: T | undefined,
  initialize: () => T,
) {
  const [local] = useState(() => {
    if (controlled !== undefined) return null;
    const initial = initialize();
    const field = new Field(initial);
    return { initial, field, ...bindField(field) };
  });

  let read: () => T;
  if (local && controlled === undefined) read = local.read;
  else if (!local && controlled !== undefined) read = () => controlled;
  else
    throw new Error(
      `${owner} cannot switch between controlled and uncontrolled modes while mounted`,
    );

  // Render from the snapshot. Two actions before the next render must each read the live value.
  const value = useSyncExternalStore(local?.subscribe ?? skipSubscription, read, read);
  return { value, read, local };
}
