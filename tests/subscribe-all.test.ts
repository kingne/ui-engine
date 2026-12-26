import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { AsyncField, Field, type Listener, subscribeAll } from '@kingne/ui-engine-core';

test('each round passes the latest values in input order regardless of notification order', () => {
  const count = new Field(0);
  const name = new Field('');
  const active = new Field(false);
  const seen: [number, string, boolean][] = [];
  subscribeAll([count, name, active], (n, text, enabled) => {
    seen.push([n, text, enabled]);
  });

  active.set(true);
  count.set(1);
  count.update((n) => n + 1);
  assert.deepEqual(seen, []);
  name.set('first');
  assert.deepEqual(seen, [[2, 'first', true]]);
  name.set('second');
  active.set(false);
  count.set(3);
  assert.deepEqual(seen, [
    [2, 'first', true],
    [3, 'second', false],
  ]);
});

test('duplicate positions and original order survive changes to the input array', () => {
  const a = new Field(0);
  const b = new Field(0);
  const inputs = [a, b, a];
  const seen: number[][] = [];
  subscribeAll(inputs, (...values) => {
    seen.push(values);
  });
  inputs.splice(0, inputs.length, b);
  b.set(2);
  a.set(1);
  b.set(3);
  assert.deepEqual(seen, [[1, 2, 1]]);
  a.set(4);
  assert.deepEqual(seen, [
    [1, 2, 1],
    [4, 3, 4],
  ]);
});

test('values are read only at completion and a failed read consumes that round', () => {
  const a = new Field(0);
  const b = new Field(0);
  const error = new Error('read failed');
  let reads = 0;
  const source = {
    subscribe: (listener: Listener) => a.subscribe(listener),
    get() {
      if (++reads === 1) throw error;
      return a.get();
    },
  };
  const seen: number[] = [];
  subscribeAll([source, b], (value) => {
    seen.push(value);
  });
  a.set(1);
  assert.equal(reads, 0);
  assert.throws(
    () => b.set(1),
    (e) => e === error,
  );
  b.set(2);
  assert.deepEqual(seen, []);
  a.set(2);
  assert.deepEqual(seen, [2]);
});

test('a listener can use just the first value and write to that source for the next round', () => {
  const a = new Field(0);
  const b = new Field('');
  const seen: number[] = [];
  subscribeAll([a, b], (value) => {
    a.update((n) => n + 1);
    seen.push(value);
  });
  a.set(1);
  b.set('first');
  b.set('second');
  assert.deepEqual(seen, [1, 2]);
  assert.equal(a.get(), 3);
});

test('a readonly tuple can mix Field values and AsyncField snapshots', async () => {
  const page = new Field(0);
  const task = new AsyncField(async () => 'done');
  const sources = [page, task] as const;
  const seen: string[] = [];
  const off = subscribeAll(sources, (n, state) => {
    seen.push(`${n}:${state.status === 'success' ? state.data : state.status}`);
  });
  page.set(1);
  await task.run();
  page.set(2);
  assert.deepEqual(seen, ['1:pending', '2:done']);
  off();
  task.dispose();
});

test('individual listeners run immediately, the group sees the latest values once per round', () => {
  const a = new Field(0);
  const b = new Field('');
  const c = new Field(false);
  const events: string[] = [];
  a.subscribe(() => {
    events.push(`a:${a.get()}`);
  });
  subscribeAll([a, b, c], () => {
    events.push(`all:${a.get()},${b.get()},${c.get()}`);
  });

  a.set(1);
  a.update((n) => n + 1);
  b.set('x');
  c.set(false);
  assert.deepEqual(events, ['a:1', 'a:2']);
  c.set(true);
  assert.deepEqual(events, ['a:1', 'a:2', 'all:2,x,true']);

  events.length = 0;
  c.set(false);
  b.set('y');
  assert.deepEqual(events, []);
  a.set(3);
  assert.deepEqual(events, ['a:3', 'all:3,y,false']);
});

test('overlapping groups track separate rounds and unsubscribe independently', () => {
  const a = new Field(0);
  const b = new Field(0);
  const c = new Field(0);
  const events: string[] = [];
  const off = subscribeAll([a, b], () => {
    events.push('ab');
  });
  subscribeAll([b, c], () => {
    events.push('bc');
  });
  b.set(1);
  a.set(1);
  a.set(2);
  off();
  off();
  c.set(1);
  b.set(2);
  c.set(2);
  assert.deepEqual(events, ['ab', 'bc', 'bc']);
});

test('empty groups stay idle and duplicate references count as one source', () => {
  const a = new Field(0);
  const empty = subscribeAll([], () => assert.fail('empty group fired'));
  empty();
  let calls = 0;
  subscribeAll([a, a], () => {
    calls++;
  });
  a.set(1);
  a.set(2);
  assert.equal(calls, 2);
});

test('unsubscribing during notification skips the pending group but preserves other listeners', () => {
  const a = new Field(0);
  const b = new Field(0);
  let calls = 0;
  b.subscribe(() => {
    off();
  });
  const off = subscribeAll([a, b], () => assert.fail('cancelled group fired'));
  b.subscribe(() => {
    calls++;
  });
  a.set(1);
  b.set(1);
  assert.equal(calls, 1);
});

test('a thrown listener propagates synchronously and consumes the completed round', () => {
  const a = new Field(0);
  const b = new Field(0);
  const error = new Error('listener failed');
  let calls = 0;
  subscribeAll([a, b], () => {
    if (++calls === 1) throw error;
  });
  a.set(1);
  assert.throws(
    () => b.set(1),
    (e) => e === error,
  );
  assert.equal(b.get(), 1);
  b.set(2);
  assert.equal(calls, 1);
  a.set(2);
  assert.equal(calls, 2);
});

test('cross-field writes count toward the next round and same-field reentry still fails', () => {
  const a = new Field(0);
  const b = new Field(0);
  let calls = 0;
  subscribeAll([a, b], () => {
    calls++;
    assert.throws(() => b.set(99), /Reentrant/);
    a.update((n) => n + 1);
  });
  a.set(1);
  b.set(1);
  b.set(2);
  assert.equal(calls, 2);
});

test('Field still rejects asynchronous listeners at runtime', () => {
  const a = new Field(0);
  subscribeAll([a], (async () => {}) as unknown as Listener);
  assert.throws(() => a.set(1), /synchronous/);
});

test('registration failure releases subscriptions already installed', () => {
  let active = 0;
  const source = {
    get: () => 0,
    subscribe() {
      active++;
      return () => {
        active--;
      };
    },
  };
  const disposed = new AsyncField(async () => 1);
  disposed.dispose();
  assert.throws(() => subscribeAll([source, disposed], () => {}), /disposed/);
  assert.equal(active, 0);
});
