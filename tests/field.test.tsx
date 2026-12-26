import { afterEach, mock, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import './dom';
import { AsyncField, Field, type ReadableField } from '@kingne/ui-engine-core';
import { useField } from '@kingne/ui-engine-react';
import { act, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { bindMuteButton } from '../apps/playground/src/bind-mute-button';
import { muted, toggleMute } from '../apps/playground/src/mute';
import { SharedField } from '../apps/playground/src/SharedField';
import { StateExamples } from '../apps/playground/src/StateExamples';

afterEach(() => mock.restore());

function Value({ source, initial }: { source: ReadableField<number>; initial?: number }) {
  const n = useField(source, initial === undefined ? undefined : () => initial);
  return <span>{n}</span>;
}

test('Field subscriptions follow prop changes and clean up in StrictMode', async () => {
  function tracked() {
    const field = new Field(0);
    let active = 0;
    let total = 0;
    return {
      get: () => field.get(),
      counts: () => ({ active, total }),
      subscribe(fn: () => void) {
        active++;
        total++;
        const off = field.subscribe(() => {
          fn();
        });
        return () => {
          active--;
          off();
        };
      },
    };
  }
  const a = tracked(),
    b = tracked();
  const root = createRoot(document.createElement('div'));
  const show = (source: typeof a) =>
    act(async () => {
      root.render(
        <StrictMode>
          <Value source={source} />
        </StrictMode>,
      );
    });
  await show(a);
  assert.equal(a.counts().active, 1);
  const before = a.counts();
  await show(a);
  assert.deepEqual(a.counts(), before);
  await show(b);
  assert.equal(a.counts().active, 0);
  assert.equal(b.counts().active, 1);
  await act(async () => root.unmount());
  assert.equal(b.counts().active, 0);
});

test('click commits only the subscribed button, reset restores both', async () => {
  const log = spyOn(console, 'log').mockImplementation(() => {});
  const el = document.createElement('div');
  const root = createRoot(el);
  await act(async () =>
    root.render(
      <StrictMode>
        <StateExamples />
      </StrictMode>,
    ),
  );
  const [bold, italic, reset] = el.querySelectorAll<HTMLButtonElement>('#fields button');
  assert.ok(bold && italic && reset);
  log.mockClear();
  await act(async () => bold.click());
  assert.deepEqual(
    log.mock.calls.map((x) => x[0]),
    ['Bold'],
  );
  assert.equal(bold.getAttribute('aria-pressed'), 'true');
  assert.equal(italic.getAttribute('aria-pressed'), 'false');
  await act(async () => italic.click());
  assert.equal(bold.getAttribute('aria-pressed'), 'true');
  await act(async () => reset.click());
  assert.equal(el.querySelectorAll('#fields [aria-pressed="true"]').length, 0);
  await act(async () => root.unmount());
});

test('external actions, native DOM and React share a Field across mounts', async () => {
  const el = document.createElement('div');
  const root = createRoot(el);
  const external = document.createElement('button');
  const unbind = bindMuteButton(external);
  try {
    toggleMute();
    assert.equal(external.getAttribute('aria-pressed'), 'true');
    await act(async () =>
      root.render(
        <StrictMode>
          <SharedField />
        </StrictMode>,
      ),
    );
    const [react, native] = el.querySelectorAll('button');
    assert.ok(react && native);
    assert.equal(react.getAttribute('aria-pressed'), 'true');
    assert.equal(native.getAttribute('aria-pressed'), 'true');

    await act(async () => external.click());
    assert.equal(react.getAttribute('aria-pressed'), 'false');
    assert.equal(native.getAttribute('aria-pressed'), 'false');
    await act(async () => react.click());
    assert.equal(muted.get(), true);
    assert.equal(external.getAttribute('aria-pressed'), 'true');
    await act(async () => native.click());
    assert.equal(react.getAttribute('aria-pressed'), 'false');

    await act(async () => root.render(null));
    external.click();
    assert.equal(muted.get(), true);
    assert.equal(native.getAttribute('aria-pressed'), 'false');
    native.click();
    assert.equal(muted.get(), true);

    await act(async () => root.render(<SharedField />));
    assert.equal(el.querySelector('button')?.getAttribute('aria-pressed'), 'true');
  } finally {
    await act(async () => root.unmount());
    unbind();
    muted.set(false);
  }
});

test('SSR uses initial snapshot, hydration catches up to current value', async () => {
  const el = document.createElement('div');
  el.innerHTML = renderToString(<Value source={new Field(1)} initial={1} />);
  assert.equal(el.textContent, '1');
  const errors: unknown[] = [];
  let root!: Root;
  await act(async () => {
    root = hydrateRoot(el, <Value source={new Field(2)} initial={1} />, {
      onRecoverableError: (e) => errors.push(e),
    });
  });
  assert.deepEqual(errors, []);
  assert.equal(el.textContent, '2');
  await act(async () => root.unmount());
});

function Status({ task }: { task: AsyncField<number> }) {
  const state = useField(task);
  return <span>{state.status === 'success' ? state.data : state.status}</span>;
}

test('AsyncField drives useField through pending and success', async () => {
  let done!: (n: number) => void;
  const task = new AsyncField(
    () =>
      new Promise<number>((r) => {
        done = r;
      }),
  );
  const el = document.createElement('div');
  const root = createRoot(el);
  await act(async () =>
    root.render(
      <StrictMode>
        <Status task={task} />
      </StrictMode>,
    ),
  );
  assert.equal(el.textContent, 'idle');
  let p!: Promise<number>;
  await act(async () => {
    p = task.run();
  });
  assert.equal(el.textContent, 'pending');
  await act(async () => {
    done(42);
    await p;
  });
  assert.equal(el.textContent, '42');
  await act(async () => root.unmount());
  task.dispose();
});
