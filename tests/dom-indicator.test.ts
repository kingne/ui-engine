import './dom';
import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { trackTabsIndicator } from '@kingne/ui-engine-dom';

test('plain DOM tabs track an explicit selection and release their layout listeners', async () => {
  const list = document.createElement('div');
  const button = document.createElement('button');
  button.id = 'profile';
  button.setAttribute('role', 'tab');
  const indicator = document.createElement('span');
  list.append(button, indicator);
  let height = 32;
  Object.defineProperties(button, {
    offsetLeft: { value: 12 },
    offsetWidth: { value: 75 },
    offsetTop: { value: 8 },
    offsetHeight: { get: () => height },
  });

  const tracker = trackTabsIndicator(indicator);
  assert.ok(tracker);
  const geometry = () => [
    indicator.style.getPropertyValue('--tabs-indicator-offset'),
    indicator.style.getPropertyValue('--tabs-indicator-size'),
  ];
  tracker.update(undefined);
  assert.equal(indicator.hidden, true);
  tracker.update(button.id);
  assert.equal(indicator.hidden, false);
  assert.deepEqual(geometry(), ['12px', '75px']);
  tracker.update(button.id, 'vertical');
  assert.deepEqual(geometry(), ['8px', '32px']);

  height = 40;
  window.dispatchEvent(new window.Event('resize'));
  assert.deepEqual(geometry(), ['8px', '40px']);
  button.remove();
  await Promise.resolve();
  assert.equal(indicator.hidden, true);
  list.append(button);
  await Promise.resolve();
  assert.equal(indicator.hidden, false);

  tracker.dispose();
  height = 50;
  window.dispatchEvent(new window.Event('resize'));
  button.remove();
  await Promise.resolve();
  assert.equal(indicator.hidden, false);
  assert.deepEqual(geometry(), ['8px', '40px']);
});
