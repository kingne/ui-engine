import './dom';
import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { act } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import App from '../apps/playground/src/App';
import { entries, exampleCode, slug } from '../apps/playground/src/catalog';
import { Demo } from '../apps/playground/src/examples';
import { Preview } from '../apps/playground/src/Preview';

test('every catalog entry has a unique page, a preview, a demo and a copyable example', () => {
  const paths = new Set<string>(['guide', 'overview', 'playground']);
  for (const entry of entries) {
    const path = slug(entry.name);
    assert.match(path, /^[a-z]+(-[a-z]+)*$/);
    assert.ok(!paths.has(path), path);
    paths.add(path);
    assert.ok(renderToString(<Preview name={entry.name} />), path);
    assert.ok(renderToString(<Demo name={entry.name} />), path);
    assert.match(exampleCode(entry), /export default function Example/);
  }
});

test('the catalog hydrates and supports keyboard search even when storage is unavailable', async () => {
  const host = document.createElement('div');
  const title = document.title;
  const before = window.location.hash;
  if (before !== '#overview') {
    const changed = new Promise((resolve) =>
      window.addEventListener('hashchange', resolve, { once: true }),
    );
    window.location.hash = 'overview';
    await changed;
  }
  const dark = document.documentElement.classList.contains('dark');
  document.body.append(host);
  const errors: unknown[] = [];
  let root: Root | undefined;
  try {
    host.innerHTML = renderToString(<App />);
    const input = host.querySelector<HTMLInputElement>('input[type="search"]');
    assert.ok(input);
    await act(async () => {
      root = hydrateRoot(host, <App />, { onRecoverableError: (error) => errors.push(error) });
    });
    assert.deepEqual(errors, []);
    assert.equal(host.querySelectorAll('.showcase h3 a').length, entries.length);
    window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
    assert.equal(document.activeElement, input);
    const setValue = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      'value',
    )?.set;
    assert.ok(setValue);
    await act(async () => {
      setValue.call(input, 'no-such-example');
      input.dispatchEvent(new window.Event('input', { bubbles: true }));
    });
    assert.equal(host.querySelectorAll('.showcase').length, 0);
    assert.ok(host.querySelector('main')?.textContent?.includes('没有匹配的组件'));
    const clear = host.querySelector<HTMLButtonElement>('main button');
    assert.ok(clear);
    await act(async () => clear.click());
    assert.equal(input.value, '');
    assert.equal(host.querySelectorAll('.showcase').length, entries.length);
    await act(async () => {
      setValue.call(input, '面包屑');
      input.dispatchEvent(new window.Event('input', { bubbles: true }));
    });
    assert.equal(host.querySelectorAll('.showcase').length, 1);
    assert.equal(host.querySelector('.showcase h3 a')?.getAttribute('href'), '#breadcrumb');
    await act(async () => {
      input.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    assert.equal(host.querySelectorAll('.showcase').length, entries.length);
    const theme = host.querySelector<HTMLButtonElement>('[aria-label="切换深色模式"]');
    assert.ok(theme);
    await act(async () => theme.click());
    assert.ok(document.documentElement.classList.contains('dark'));
  } finally {
    await act(async () => root?.unmount());
    document.documentElement.classList.toggle('dark', dark);
    window.location.hash = before;
    document.title = title;
    host.remove();
  }
});
