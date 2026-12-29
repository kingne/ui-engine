export type Listener = (this: void) => undefined;
export type Updater<T> = (previous: T) => T;

export interface ReadableField<T> {
  get(): T;
  subscribe(listener: Listener): () => void;
}

export interface WritableField<T> extends ReadableField<T> {
  set(value: T): void;
  update(fn: Updater<T>): void;
}

type Entry = {
  run: Listener;
  active: boolean;
};

function requireSync(value: unknown): void {
  if (value != null && typeof (value as { then?: unknown }).then === 'function') {
    throw new TypeError('Field requires synchronous values and callbacks');
  }
}

export class Field<T> implements WritableField<T> {
  #value: T;
  #entries: Set<Entry> | undefined;
  #snapshot: readonly Entry[] | undefined;
  #busy = false;

  constructor(initial: T) {
    requireSync(initial);
    this.#value = initial;
  }

  get(): T {
    return this.#value;
  }

  #beginWrite(): void {
    if (this.#busy) throw new Error('Reentrant Field write');
    this.#busy = true;
  }

  #commit(next: T): void {
    if (Object.is(this.#value, next)) return;
    requireSync(next);
    this.#value = next;
    this.#notify();
  }

  set(next: T): void {
    this.#beginWrite();
    try {
      this.#commit(next);
    } finally {
      this.#busy = false;
    }
  }

  update(fn: Updater<T>): void {
    this.#beginWrite();
    try {
      this.#commit(fn(this.#value));
    } finally {
      this.#busy = false;
    }
  }

  subscribe(listener: Listener): () => void {
    const entry: Entry = { run: listener, active: true };
    this.#entries ??= new Set();
    this.#entries.add(entry);
    this.#snapshot = undefined;

    return () => {
      if (!this.#entries?.delete(entry)) return;
      entry.active = false;
      this.#snapshot = undefined;
    };
  }

  clearListeners(): void {
    if (!this.#entries) return;
    for (const entry of this.#entries) entry.active = false;
    this.#entries = undefined;
    this.#snapshot = undefined;
  }

  #notify(): void {
    // Freeze membership for this pass. Cancellations still affect the shared entries.
    this.#snapshot ??= this.#entries ? [...this.#entries] : [];
    for (const { run, active } of this.#snapshot) {
      if (active) requireSync(run());
    }
  }
}
