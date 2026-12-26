import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { Portal } from '@kingne/ui-engine-react';
import { act, createContext, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { ServerPortal } from './fixtures/ssr-portal';

let host: HTMLDivElement;
let root: Root | undefined;

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
});

afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  host.remove();
});

async function render(node: ReactNode) {
  root ??= createRoot(host);
  await act(async () => root?.render(<StrictMode>{node}</StrictMode>));
}

test('the default target is body, with no wrapper, duplicate or leftover nodes', async () => {
  const original = Array.from(document.body.childNodes);
  await render(
    <Portal>
      <span>One</span>
      <span>Two</span>
    </Portal>,
  );
  assert.equal(host.childNodes.length, 0);
  const added = Array.from(document.body.childNodes).slice(original.length);
  assert.deepEqual(
    added.map((node) => node.textContent),
    ['One', 'Two'],
  );
  await render(null);
  assert.deepEqual(Array.from(document.body.childNodes), original);
});

test('null waits for the target, switching targets cleans up only the owned subtree', async () => {
  const first = document.createElement('div');
  const second = document.createDocumentFragment();
  first.textContent = 'Existing';
  const show = (target: Element | DocumentFragment | null | undefined) =>
    render(
      <Portal container={target}>
        <span id="relocated">Child</span>
      </Portal>,
    );

  await show(null);
  assert.equal(document.getElementById('relocated'), null);
  await show(first);
  assert.equal(first.textContent, 'ExistingChild');
  const child = first.lastChild;
  await show(first);
  assert.equal(first.lastChild, child);
  await show(second);
  assert.equal(first.textContent, 'Existing');
  assert.equal(second.textContent, 'Child');
  await show(undefined);
  assert.equal(second.childNodes.length, 0);
  assert.equal(document.getElementById('relocated')?.parentElement, document.body);
  await show(null);
  assert.equal(document.getElementById('relocated'), null);
});

test('ShadowRoot keeps React context and event propagation across the DOM boundary', async () => {
  const shadowHost = document.createElement('div');
  const shadow = shadowHost.attachShadow({ mode: 'open' });
  document.body.append(shadowHost);
  const Label = createContext('Fallback');
  const events: string[] = [];
  try {
    await render(
      <Label.Provider value="Inside">
        <div onClickCapture={() => events.push('parent')}>
          <Portal container={shadow}>
            <button type="button" onClick={() => events.push('child')}>
              <Label.Consumer>{(label) => label}</Label.Consumer>
            </button>
          </Portal>
        </div>
      </Label.Provider>,
    );
    const button = shadow.querySelector('button');
    assert.ok(button);
    assert.equal(button.parentNode, shadow);
    assert.equal(button.textContent, 'Inside');
    assert.equal(host.querySelector('button'), null);
    await act(async () => button.click());
    assert.deepEqual(events, ['parent', 'child']);
    await render(null);
    assert.equal(shadow.childNodes.length, 0);
    assert.ok(shadowHost.isConnected);
  } finally {
    shadowHost.remove();
  }
});

test('server markup omits portal children and hydrates body and ref targets exactly once', async () => {
  const server = Bun.spawnSync([process.execPath, `${import.meta.dir}/fixtures/ssr-portal.tsx`]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  assert.equal(host.textContent, 'Inline');
  const target = host.querySelector('main > div');
  assert.ok(target);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerPortal />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.equal(host.querySelector('main > div'), target);
    assert.equal(target.textContent, 'Custom');
    assert.equal(document.querySelectorAll('body > #portal-body').length, 1);
    assert.equal(document.querySelectorAll('body > strong').length, 1);
  } finally {
    warnings.mockRestore();
  }
  await render(null);
  assert.equal(target.childNodes.length, 0);
  assert.equal(document.getElementById('portal-body'), null);
});
