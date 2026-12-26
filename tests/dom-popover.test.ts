import './dom';
import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { trackPopover } from '@kingne/ui-engine-dom';

test('placement follows nested scrolling, flips near edges and clamps to the viewport', () => {
  const list = document.createElement('div');
  const trigger = document.createElement('button');
  const panel = document.createElement('div');
  list.append(trigger);
  document.body.append(list, panel);
  let x = 80;
  let y = 120;
  trigger.getBoundingClientRect = () => new window.DOMRect(x, y, 40, 30);
  panel.getBoundingClientRect = () => new window.DOMRect(0, 0, 120, 60);
  const geometry = () => [panel.dataset.side, panel.style.left, panel.style.top];
  let stop = trackPopover(trigger, panel);
  try {
    assert.deepEqual(geometry(), ['bottom', '40px', '158px']);
    x = 2;
    y = window.innerHeight - 40;
    list.dispatchEvent(new window.Event('scroll'));
    assert.deepEqual(geometry(), ['top', '8px', `${y - 68}px`]);
    x = window.innerWidth - 40;
    y = 0;
    window.dispatchEvent(new window.Event('resize'));
    assert.deepEqual(geometry(), ['bottom', `${window.innerWidth - 128}px`, '38px']);
    stop?.();
    const previous = geometry();
    x = 200;
    y = 140;
    list.dispatchEvent(new window.Event('scroll'));
    window.dispatchEvent(new window.Event('resize'));
    assert.deepEqual(geometry(), previous);

    trigger.style.direction = 'rtl';
    stop = trackPopover(trigger, panel, { side: 'top', align: 'start', offset: 12 });
    assert.deepEqual(geometry(), ['top', '120px', '68px']);
    y = 10;
    list.dispatchEvent(new window.Event('scroll'));
    assert.deepEqual(geometry(), ['bottom', '120px', '52px']);
  } finally {
    stop?.();
    list.remove();
    panel.remove();
  }
});

test('one observer tracks the trigger and panel and disconnects on disposal', () => {
  const original = Object.getOwnPropertyDescriptor(window, 'ResizeObserver');
  const targets = new Set<Element>();
  let notify = () => {};
  class ResizeObserverStub {
    constructor(callback: () => void) {
      notify = callback;
    }
    observe(node: Element) {
      targets.add(node);
    }
    disconnect() {
      targets.clear();
    }
  }
  Object.defineProperty(window, 'ResizeObserver', {
    configurable: true,
    value: ResizeObserverStub,
  });
  try {
    const trigger = document.createElement('button');
    const panel = document.createElement('div');
    trigger.getBoundingClientRect = () => new window.DOMRect(200, 100, 40, 30);
    let width = 80;
    panel.getBoundingClientRect = () => new window.DOMRect(0, 0, width, 60);
    const dispose = trackPopover(trigger, panel, { align: 'end' });
    assert.ok(targets.has(trigger) && targets.has(panel));
    assert.equal(panel.style.left, '160px');
    width = 100;
    notify();
    assert.equal(panel.style.left, '140px');
    dispose?.();
    assert.equal(targets.size, 0);
  } finally {
    if (original) Object.defineProperty(window, 'ResizeObserver', original);
    else Reflect.deleteProperty(window, 'ResizeObserver');
  }
});
