import { test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  AsyncField,
  CancelledError,
  Field,
  type Listener,
  TimeoutError,
} from '@kingne/ui-engine-core';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((ok, fail) => {
    resolve = ok;
    reject = fail;
  });
  return { promise, resolve, reject };
}
const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
const cancelled = (reason: string) => (e: unknown) =>
  e instanceof CancelledError && e.reason === reason;

test('Field identity, Object.is and update', () => {
  const f = new Field(NaN);
  let count = 0;
  const cb = () => {
    count++;
    return undefined;
  };
  const off = f.subscribe(cb);
  f.subscribe(cb);
  f.set(NaN);
  f.set(0);
  off();
  off();
  f.update((x) => -x);
  assert.equal(count, 3);
});

test('set stores functions and clearing listeners takes effect during notification', () => {
  const f = new Field<() => number>(() => 0);
  const next = () => 1;
  const off = f.subscribe(() => {
    f.clearListeners();
  });
  f.subscribe(() => assert.fail('cleared listener ran'));
  f.set(next);
  assert.equal(f.get(), next);
  off();
  f.update((previous) => () => previous() + 1);
  assert.equal(f.get()(), 2);
});

test('same-value reentrant writes throw before the equality check', () => {
  const field = new Field(false);
  field.subscribe(() => {
    field.set(field.get());
  });
  assert.throws(() => field.set(true), /Reentrant/);
  assert.equal(field.get(), true);
});

test('unsubscribe immediately and subscribe next time', () => {
  const f = new Field(0);
  const hits: string[] = [];
  const offA = f.subscribe(() => {
    offA();
    offB();
    f.subscribe(() => {
      hits.push('C');
    });
    hits.push('A');
  });
  const offB = f.subscribe(() => {
    hits.push('B');
  });
  f.set(1);
  f.set(2);
  assert.deepEqual(hits, ['A', 'C']);
});

test('clearing and reusing a Field during notification starts a new listener group', () => {
  const field = new Field(0);
  const hits: number[] = [];
  const log = () => {
    hits.push(field.get());
    return undefined;
  };
  field.subscribe(() => {
    if (field.get() !== 3) return;
    field.clearListeners();
    field.subscribe(log);
  });
  const off = field.subscribe(log);
  field.set(1);
  field.set(2);
  field.set(3);
  off();
  field.set(4);
  assert.deepEqual(hits, [1, 2, 4]);
});

test('new subscriptions survive a failed notification and start on the next write', () => {
  const field = new Field(0);
  const hits: number[] = [];
  const stop = field.subscribe(() => {
    field.subscribe(() => {
      hits.push(field.get());
    });
  });
  const fail = field.subscribe(() => {
    throw new Error('stop here');
  });
  assert.throws(() => field.set(1), /stop here/);
  stop();
  fail();
  field.set(2);
  field.set(3);
  assert.deepEqual(hits, [2, 3]);
});

test('sync fail fast, no rollback, guard recovers', () => {
  const f = new Field(0);
  const err = new Error('bad');
  const off = f.subscribe(() => {
    throw err;
  });
  let n = 0;
  f.subscribe(() => {
    n++;
  });
  assert.throws(
    () => f.set(1),
    (e) => e === err,
  );
  assert.equal(f.get(), 1);
  assert.equal(n, 0);
  off();
  f.set(2);
  assert.equal(n, 1);
});

test('instance guard covers updater and cross-field cycle', () => {
  const a = new Field(0),
    b = new Field(0);
  assert.throws(
    () =>
      a.update(() => {
        a.set(1);
        return 2;
      }),
    /Reentrant/,
  );
  a.subscribe(() => {
    b.set(1);
  });
  b.subscribe(() => {
    a.set(2);
  });
  assert.throws(() => a.set(1), /Reentrant/);
  assert.equal(b.get(), 1);
});

test('thenables rejected at runtime even from untyped JS', () => {
  assert.throws(() => new Field(Promise.resolve(0)), TypeError);
  const f = new Field(0);
  f.subscribe((async () => {}) as unknown as Listener);
  assert.throws(() => f.set(1), TypeError);
});

test('timeout accepts only integers in the timer range', () => {
  for (const timeoutMs of [-1, 1.5, NaN, Infinity, 2147483648]) {
    assert.throws(() => new AsyncField(async () => 1, { timeoutMs }), RangeError);
  }
  for (const timeoutMs of [0, 2147483647]) {
    assert.doesNotThrow(() => new AsyncField(async () => 1, { timeoutMs }));
  }
});

test('dedupe compares argument identity and replacements keep the pending snapshot', async () => {
  const field = new AsyncField(async (_, item: { id: number }) => item.id);
  const item = { id: 1 };
  const first = field.run(item);
  const pending = field.get();
  assert.equal(first, field.run(item));
  const second = field.run({ ...item });
  assert.equal(field.get(), pending);
  await assert.rejects(first, cancelled('superseded'));
  assert.equal(await second, 1);
});

test('dedupe distinguishes a missing argument from explicit undefined', async () => {
  const field = new AsyncField(async (_, ...args: unknown[]) => args.length);
  const first = field.run(undefined);
  const second = field.run();
  await assert.rejects(first, cancelled('superseded'));
  assert.equal(await second, 0);
});

test('idle pending success, stable snapshot, reset', async () => {
  const f = new AsyncField(async (_, n: number) => n * 2);
  const seen: string[] = [];
  f.subscribe(() => {
    seen.push(f.get().status);
  });
  const p = f.run(3);
  assert.equal(f.get().status, 'pending');
  assert.equal(await p, 6);
  assert.deepEqual(f.get(), { status: 'success', data: 6 });
  assert.equal(f.get(), f.get());
  f.cancel();
  f.reset();
  assert.deepEqual(seen, ['pending', 'success', 'idle']);
});

test('latest wins even when older task ignores abort', async () => {
  const a = deferred<number>(),
    b = deferred<number>();
  let first!: AbortSignal;
  const f = new AsyncField((signal, n: number) => {
    if (n === 1) first = signal;
    return n === 1 ? a.promise : b.promise;
  });
  const p = f.run(1);
  await Promise.resolve();
  const next = f.run(2);
  await assert.rejects(p, cancelled('superseded'));
  assert.ok(first.aborted);
  b.resolve(2);
  assert.equal(await next, 2);
  a.resolve(1);
  await tick();
  assert.deepEqual(f.get(), { status: 'success', data: 2 });
});

test('cancel before task starts', async () => {
  let count = 0;
  const f = new AsyncField(async () => ++count);
  const p = f.run();
  f.cancel();
  await assert.rejects(p, cancelled('cancel'));
  assert.equal(count, 0);
});

test('dedupe in flight only and opt out', async () => {
  const f = new AsyncField(async (_, k: string) => k);
  const a = f.run('x');
  assert.equal(a, f.run('x'));
  await a;
  const b = f.run('x');
  assert.notEqual(a, b);
  await b;
  const g = new AsyncField(async () => 2, { dedupe: false });
  const first = g.run();
  const next = g.run();
  await assert.rejects(first, cancelled('superseded'));
  await next;
});

test('task throws synchronously, rejects, then succeeds', async () => {
  const err = new Error('bad');
  const f = new AsyncField((_, n: number) => {
    if (!n) throw err;
    return n === 1 ? Promise.reject(err) : Promise.resolve(n);
  });
  for (const n of [0, 1]) {
    await assert.rejects(f.run(n), (e) => e === err);
    assert.deepEqual(f.get(), { status: 'error', error: err });
  }
  assert.equal(await f.run(2), 2);
});

test('timeout releases even a blocked task and ignores late rejection', async () => {
  const job = deferred<number>();
  let signal!: AbortSignal;
  const f = new AsyncField(
    (s) => {
      signal = s;
      return job.promise;
    },
    { timeoutMs: 10 },
  );
  await assert.rejects(f.run(), TimeoutError);
  assert.ok(signal.aborted);
  job.reject(new Error('late'));
  await tick();
  assert.equal(f.get().status, 'error');
});

test('reset and dispose reject pending jobs and dispose is terminal', async () => {
  const f = new AsyncField(() => deferred<number>().promise);
  const a = f.run();
  f.reset();
  await assert.rejects(a, cancelled('reset'));
  const b = f.run();
  await Promise.resolve();
  f.dispose();
  f.dispose();
  await assert.rejects(b, cancelled('dispose'));
  assert.throws(() => f.run(), /disposed/);
  assert.throws(() => f.subscribe(() => {}), /disposed/);
});

test('a rejected reentrant dispose leaves the instance usable', async () => {
  const field = new AsyncField(async () => 42);
  const off = field.subscribe(() => {
    if (field.get().status === 'pending') field.dispose();
  });
  await assert.rejects(field.run(), /Reentrant/);
  off();
  assert.equal(await field.run(), 42);
});

test('dispose remains terminal when an idle listener throws', async () => {
  const field = new AsyncField(async () => 42);
  const pending = field.run();
  const error = new Error('idle listener');
  field.subscribe(() => {
    if (field.get().status === 'idle') throw error;
  });
  assert.throws(
    () => field.dispose(),
    (e) => e === error,
  );
  await assert.rejects(pending, cancelled('dispose'));
  assert.equal(field.get().status, 'idle');
  field.dispose();
  assert.throws(() => field.run(), /disposed/);
  assert.throws(() => field.subscribe(() => {}), /disposed/);
});

test('pending listener cannot reenter and next run succeeds', async () => {
  const f = new AsyncField(async () => 2);
  const off = f.subscribe(() => {
    if (f.get().status === 'pending') f.cancel();
  });
  await assert.rejects(f.run(), /Reentrant/);
  assert.equal(f.get().status, 'error');
  off();
  assert.equal(await f.run(), 2);
});

test('subscriber exception after success rejects run without rollback', async () => {
  const f = new AsyncField(async () => 1);
  const err = new Error('subscriber');
  f.subscribe(() => {
    if (f.get().status === 'success') throw err;
  });
  await assert.rejects(f.run(), (e) => e === err);
  assert.equal(f.get().status, 'success');
});
