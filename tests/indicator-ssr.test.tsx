import './dom';
import { spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { trackTabsIndicator } from '@kingne/ui-engine-dom';
import { act } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { animateElement } from '../registry/animations/animate-element';
import { bindIndicatorMotion } from '../registry/animations/bind-indicator-motion';
import { Indicators } from './fixtures/ssr-indicators';

test('a document without a browser window cannot start observers or playback', () => {
  const doc = document.implementation.createHTMLDocument();
  const line = doc.createElement('span');
  doc.body.append(line);
  line.animate = () => assert.fail('unexpected animation');
  assert.equal(doc.defaultView, null);
  assert.equal(trackTabsIndicator(line), undefined);
  assert.equal(bindIndicatorMotion(line, 'vertical'), undefined);
  assert.equal(animateElement(line, [], 200), null);
});

test('SSR indicators reuse server nodes, measure on hydration and only animate later changes', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-indicators.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  const container = document.createElement('div');
  container.innerHTML = server.stdout.toString();
  const lines = Array.from(container.querySelectorAll('span'));
  assert.deepEqual(
    lines.map((line) => line.dataset.uiMotion),
    ['indicator', 'js', 'none'],
  );
  const played: HTMLElement[] = [];
  for (const line of lines) {
    assert.ok(line.hidden);
    assert.equal(line.style.length, 0);
    const buttons = line.parentElement?.querySelectorAll('button');
    assert.equal(buttons?.[1]?.getAttribute('aria-selected'), 'true');
    buttons?.forEach((button, index) => {
      Object.defineProperties(button, {
        offsetLeft: { value: index === 0 ? 4 : 64 },
        offsetWidth: { value: index === 0 ? 56 : 88 },
      });
    });
    Object.defineProperty(line, 'animate', {
      value() {
        played.push(line);
        return { cancel() {} };
      },
    });
  }

  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  let root: Root | undefined;
  try {
    await act(async () => {
      root = hydrateRoot(container, <Indicators />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    for (const line of lines) {
      assert.ok(container.contains(line));
      assert.equal(line.hidden, false);
      assert.equal(line.style.getPropertyValue('--tabs-indicator-offset'), '64px');
      assert.equal(line.style.getPropertyValue('--tabs-indicator-size'), '88px');
    }
    assert.equal(played.length, 0);
    await act(async () => {
      for (const line of lines) line.parentElement?.querySelector('button')?.click();
    });
    for (const line of lines) {
      assert.equal(line.style.getPropertyValue('--tabs-indicator-offset'), '4px');
      assert.equal(line.style.getPropertyValue('--tabs-indicator-size'), '56px');
    }
    assert.equal(played.length, 1);
    assert.equal(played[0], lines[1]);
  } finally {
    warnings.mockRestore();
    await act(async () => root?.unmount());
  }
});
