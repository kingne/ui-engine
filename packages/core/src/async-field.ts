import { Field, type Listener, type ReadableField } from './field';

const MAX_TIMEOUT_MS = 2_147_483_647;

type TaskResult<T> =
  | { readonly status: 'success'; readonly data: T }
  | { readonly status: 'error'; readonly error: unknown };

export type AsyncState<T> =
  { readonly status: 'idle' } | { readonly status: 'pending' } | TaskResult<T>;

export type CancelReason = 'cancel' | 'superseded' | 'reset' | 'dispose';

export class CancelledError extends Error {
  readonly reason: CancelReason;
  constructor(reason: CancelReason) {
    super(reason);
    this.name = 'CancelledError';
    this.reason = reason;
  }
}

export class TimeoutError extends Error {
  constructor(ms: number) {
    super(`Timed out after ${ms} ms`);
    this.name = 'TimeoutError';
  }
}

export type Task<T, A extends unknown[]> = (signal: AbortSignal, ...args: A) => Promise<T>;

export interface AsyncOptions {
  timeoutMs?: number;
  dedupe?: boolean;
}

type Job<T, A extends unknown[]> = {
  args: A;
  controller: AbortController;
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (error: unknown) => void;
  timer?: ReturnType<typeof setTimeout>;
};

function sameArgs(a: readonly unknown[], b: readonly unknown[]): boolean {
  return a.length === b.length && a.every((value, i) => Object.is(value, b[i]));
}

function createJob<T, A extends unknown[]>(args: A): Job<T, A> {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((ok, fail) => {
    resolve = ok;
    reject = fail;
  });
  return { args, controller: new AbortController(), promise, resolve, reject };
}

export class AsyncField<T, A extends unknown[] = []> implements ReadableField<AsyncState<T>> {
  #state = new Field<AsyncState<T>>({ status: 'idle' });
  #task: Task<T, A>;
  #timeout: number;
  #dedupe: boolean;
  #job: Job<T, A> | undefined;
  #changing = false;
  #disposed = false;

  constructor(task: Task<T, A>, options: AsyncOptions = {}) {
    this.#task = task;
    this.#timeout = options.timeoutMs ?? 0;
    this.#dedupe = options.dedupe ?? true;
    if (!Number.isInteger(this.#timeout) || this.#timeout < 0 || this.#timeout > MAX_TIMEOUT_MS) {
      throw new RangeError(`timeoutMs must be an integer from 0 to ${MAX_TIMEOUT_MS}`);
    }
  }

  get(): AsyncState<T> {
    return this.#state.get();
  }

  subscribe(listener: Listener): () => void {
    if (this.#disposed) throw new Error('AsyncField disposed');
    return this.#state.subscribe(listener);
  }

  #guard(): void {
    if (this.#disposed) throw new Error('AsyncField disposed');
    if (this.#changing) throw new Error('Reentrant AsyncField operation');
  }

  // Keep the exact same promise for duplicate requests.
  run(...args: A): Promise<T> {
    this.#guard();
    const old = this.#job;
    if (this.#dedupe && old && sameArgs(args, old.args)) return old.promise;

    const job = createJob<T, A>(args);
    this.#changing = true;
    try {
      if (old) this.#abort(old, new CancelledError('superseded'));
      this.#job = job;
      if (this.#timeout) {
        job.timer = setTimeout(() => {
          const error = new TimeoutError(this.#timeout);
          this.#finish(job, { status: 'error', error }, true);
        }, this.#timeout);
      }
      if (!old) this.#state.set({ status: 'pending' });
    } catch (error) {
      this.#finish(job, { status: 'error', error });
      return job.promise;
    } finally {
      this.#changing = false;
    }

    this.#execute(job);
    return job.promise;
  }

  #execute(job: Job<T, A>): void {
    // No task launch if cancelled in the same turn. Handle late rejections too.
    void Promise.resolve()
      .then(() => {
        if (this.#job !== job) return;
        const task = this.#task;
        return task(job.controller.signal, ...job.args).then((data) =>
          this.#finish(job, { status: 'success', data }),
        );
      })
      .catch((error) => this.#finish(job, { status: 'error', error }));
  }

  #finish(job: Job<T, A>, state: TaskResult<T>, timedOut = false): void {
    if (this.#job !== job) return;
    this.#changing = true;
    this.#job = undefined;
    clearTimeout(job.timer);
    try {
      if (timedOut && state.status === 'error') job.controller.abort(state.error);
      this.#state.set(state);
      if (state.status === 'success') job.resolve(state.data);
      else job.reject(state.error);
    } catch (error) {
      job.reject(error);
    } finally {
      this.#changing = false;
    }
  }

  #abort(job: Job<T, A>, error: CancelledError): void {
    clearTimeout(job.timer);
    job.reject(error);
    job.controller.abort(error);
  }

  #stop(reason: 'cancel' | 'reset' | 'dispose'): void {
    this.#guard();
    const job = this.#job;
    if (!job && reason === 'cancel') return;

    this.#changing = true;
    try {
      this.#job = undefined;
      if (job) this.#abort(job, new CancelledError(reason));
      if (this.get().status !== 'idle') this.#state.set({ status: 'idle' });
    } finally {
      this.#changing = false;
      if (reason === 'dispose') {
        this.#disposed = true;
        this.#state.clearListeners();
      }
    }
  }

  cancel(): void {
    this.#stop('cancel');
  }

  reset(): void {
    this.#stop('reset');
  }

  dispose(): void {
    if (this.#disposed) return;
    this.#stop('dispose');
  }
}
