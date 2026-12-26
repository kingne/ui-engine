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

const EMPTY: readonly Entry[] = [];

function requireSync(value: unknown): void {
  if (value != null && typeof (value as { then?: unknown }).then === 'function') {
    throw new TypeError('Field requires synchronous values and callbacks');
  }
}

export class Field<T> implements WritableField<T> {
  #value: T;
  #entries: readonly Entry[] = EMPTY;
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
    this.#entries = [...this.#entries, entry];

    return () => {
      if (!entry.active) return;
      entry.active = false;
      this.#entries = this.#entries.filter((item) => item !== entry);
    };
  }

  clearListeners(): void {
    for (const entry of this.#entries) entry.active = false;
    this.#entries = EMPTY;
  }

  #notify(): void {
    for (const { run, active } of this.#entries) {
      if (active) requireSync(run());
    }
  }
}
