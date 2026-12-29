'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { useControllableField, useField, useFieldState } from '../use-field';

export type UseTagsInputOptions = {
  disabled?: boolean;
  readOnly?: boolean;
} & (
  | { value: readonly string[]; defaultValue?: never; onValueChange: (next: string[]) => void }
  | { value?: never; defaultValue?: readonly string[]; onValueChange?: (next: string[]) => void }
);

function unique(values: readonly string[]) {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

export function useTagsInput(options: UseTagsInputOptions = {}) {
  const {
    value: controlled,
    defaultValue = [],
    onValueChange,
    disabled = false,
    readOnly = false,
  } = options;
  const locked = disabled || readOnly;
  const {
    value: current,
    read,
    local,
  } = useControllableField<readonly string[]>('useTagsInput', controlled, () =>
    unique(defaultValue),
  );

  const value = useMemo(() => unique(current), [current]);
  const inputRef = useRef<HTMLInputElement>(null);
  const text = useFieldState('');
  const draft = useField(text);
  const pending = useRef<string[]>([]);

  // Clear a controlled draft only once the parent accepts the requested tags.
  useLayoutEffect(() => {
    if (pending.current.length && pending.current.every((tag) => value.includes(tag))) {
      pending.current = [];
      text.set('');
    }
  }, [value, text]);

  function setDraft(next: string) {
    if (locked) return;
    pending.current = [];
    text.set(next);
  }

  function publish(next: string[]) {
    local?.field.set([...next]);
    onValueChange?.(next);
  }

  // Adding a suggestion leaves the user's draft untouched.
  function add(raw: string) {
    if (locked) return;
    const tag = raw.trim();
    const previous = unique(read());
    if (tag && !previous.includes(tag)) publish([...previous, tag]);
  }

  function commit(raw = text.get()) {
    if (locked) return;
    const previous = unique(read());
    const additions = unique(raw.split(/[,，\r\n]/)).filter((tag) => !previous.includes(tag));
    if (!additions.length) {
      setDraft('');
      return;
    }
    if (local) setDraft('');
    else {
      pending.current = additions;
      text.set(raw.replace(/[\r\n]+/g, ', '));
    }
    publish([...previous, ...additions]);
  }

  function remove(tag: string) {
    if (locked) return;
    const previous = unique(read());
    if (previous.includes(tag)) publish(previous.filter((item) => item !== tag));
  }

  function clear() {
    if (!locked && unique(read()).length) publish([]);
  }

  function reset() {
    pending.current = [];
    text.set('');
    if (local) local.field.set(local.initial);
  }

  return {
    value,
    draft,
    disabled,
    readOnly,
    inputRef,
    setDraft,
    add,
    commit,
    remove,
    clear,
    reset,
  };
}

export type UseTagsInputReturn = ReturnType<typeof useTagsInput>;
