import './dom';
import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { Command, LineChart } from '@kingne/ui-engine-react/ui';
import { act } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

test('inline command stays in place on hydration, filters aliases, skips disabled actions and allows repeats', async () => {
  const calls: string[] = [];
  const view = (
    <Command
      label="Actions"
      items={[
        { label: '新建', value: 'create' },
        { label: '删除', value: 'remove', disabled: true },
        { label: '导出', value: 'export', keywords: ['Download'] },
      ]}
      onSelect={(value) => calls.push(value)}
    />
  );
  const host = document.body.appendChild(document.createElement('div'));
  host.innerHTML = renderToString(view);
  const input = host.querySelector('input');
  if (!input) throw new Error('Command missing input');
  let scrolled = 0;
  for (const button of host.querySelectorAll('button')) button.scrollIntoView = () => scrolled++;
  const errors: unknown[] = [];
  let root: Root | undefined;
  const key = async (key: string, isComposing = false) => {
    await act(async () => {
      input.dispatchEvent(
        new window.KeyboardEvent('keydown', { key, isComposing, bubbles: true, cancelable: true }),
      );
    });
  };
  try {
    await act(async () => {
      root = hydrateRoot(host, view, { onRecoverableError: (error) => errors.push(error) });
    });
    assert.deepEqual(errors, []);
    assert.equal(host.querySelector('input'), input);
    assert.equal(scrolled, 0);
    await act(async () => input.focus());
    await key('ArrowDown');
    assert.ok(scrolled > 0);
    assert.equal(
      document.getElementById(input.getAttribute('aria-activedescendant') ?? '')?.textContent,
      '导出',
    );
    await key('Enter', true);
    assert.deepEqual(calls, []);
    await key('Enter');
    await key('Enter');
    assert.deepEqual(calls, ['export', 'export']);
    const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
    assert.ok(set);
    await act(async () => {
      set.call(input, 'down');
      input.dispatchEvent(new window.Event('input', { bubbles: true }));
    });
    assert.equal(host.querySelectorAll('button').length, 1);
    await key('Escape');
    assert.equal(input.value, '');
    assert.equal(host.querySelectorAll('button').length, 3);
    await act(async () => host.querySelector('button')?.click());
    assert.deepEqual(calls, ['export', 'export', 'create']);
  } finally {
    await act(async () => root?.unmount());
    host.remove();
  }
});

test('LineChart supports negative, singleton and flat data and keeps all values available to assistive technology', () => {
  const view = (values: number[]) => (
    <LineChart label="Series" data={values.map((value, i) => ({ label: `sample-${i}`, value }))} />
  );
  for (const values of [[1], [4, 4], [-12, 4, 3, 5, 6, 0, 2, -2, 4, 6, 8, 12]]) {
    const markup = renderToString(view(values));
    assert.doesNotMatch(markup, /NaN|Infinity/);
    assert.equal(markup.match(/<li[ >]/g)?.length, values.length);
  }
  assert.match(renderToString(view([])), /暂无数据/);
  assert.throws(() => renderToString(view([NaN])), RangeError);
  assert.doesNotMatch(
    renderToString(
      <LineChart
        label="series"
        fillArea={false}
        data={[
          { label: 'first', value: 2 },
          { label: 'last', value: 1 },
        ]}
      />,
    ),
    /fill="url/,
  );
});
