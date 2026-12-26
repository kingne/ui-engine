import './dom';
import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { computePosition, observeMove, trackPopover, trackPosition } from '@kingne/ui-engine-dom';

test('computePosition respects the requested side on ties, direction and boundary origin', () => {
  const input = {
    trigger: { x: 160, y: 130, width: 40, height: 40 },
    panel: { width: 100, height: 80 },
    boundary: { x: 100, y: 50, width: 300, height: 200 },
  };
  // Both sides have 64px free. Clamp to the padded edge on the requested side.
  assert.deepEqual(computePosition(input), { side: 'bottom', x: 130, y: 162 });
  assert.deepEqual(computePosition({ ...input, side: 'top', align: 'end', rtl: true }), {
    side: 'top',
    x: 160,
    y: 58,
  });
  assert.deepEqual(
    computePosition({
      ...input,
      trigger: { ...input.trigger, y: 180 },
      align: 'start',
      rtl: true,
      offset: 12,
    }),
    { side: 'top', x: 108, y: 88 },
  );
});

interface Observation {
  target?: Element;
  options: IntersectionObserverInit;
  emit(ratio: number): void;
}

function withIntersectionObserver(run: (latest: () => Observation) => void) {
  const original = Object.getOwnPropertyDescriptor(window, 'IntersectionObserver');
  let current: Observer;
  class Observer {
    target?: Element;
    constructor(
      readonly notify: (entries: { intersectionRatio: number }[]) => void,
      readonly options: IntersectionObserverInit,
    ) {
      current = this;
    }
    observe(target: Element) {
      this.target = target;
    }
    disconnect() {
      delete this.target;
    }
    emit(intersectionRatio: number) {
      this.notify([{ intersectionRatio }]);
    }
  }
  Object.defineProperty(window, 'IntersectionObserver', { configurable: true, value: Observer });
  try {
    run(() => current);
  } finally {
    if (original) Object.defineProperty(window, 'IntersectionObserver', original);
    else Reflect.deleteProperty(window, 'IntersectionObserver');
  }
}

test('trackPopover follows repeated layout shifts with no scroll, resize or animation changes', () => {
  withIntersectionObserver((latest) => {
    const trigger = document.createElement('button');
    const panel = document.createElement('div');
    panel.dataset.uiMotion = 'panel-enter';
    panel.style.translate = '0 4px';
    let rect = new window.DOMRect(80, 120, 40, 30);
    trigger.getBoundingClientRect = () => rect;
    panel.getBoundingClientRect = () => new window.DOMRect(0, 4, 120, 60);
    const stop = trackPopover(trigger, panel);
    const mutations = new window.MutationObserver(() => {});
    mutations.observe(panel, { attributes: true });
    try {
      const first = latest();
      assert.equal(first.target, trigger);
      assert.equal(
        first.options.rootMargin,
        `-120px ${120 - window.innerWidth}px ${150 - window.innerHeight}px -80px`,
      );
      assert.equal(panel.style.top, '158px');
      first.emit(1);
      window.dispatchEvent(new window.Event('scroll'));
      assert.equal(latest(), first);
      assert.deepEqual(mutations.takeRecords(), []);

      rect = new window.DOMRect(80, 160, 40, 30);
      first.emit(0);
      assert.equal(panel.style.top, '198px');
      assert.equal(first.target, undefined);
      const second = latest();
      assert.notEqual(second.options.rootMargin, first.options.rootMargin);

      rect = new window.DOMRect(120, 100, 40, 30);
      first.emit(0);
      assert.equal(panel.style.top, '198px');
      second.emit(0);
      assert.equal(panel.style.top, '138px');
      assert.equal(panel.style.left, '80px');
      assert.equal(panel.dataset.uiMotion, 'panel-enter');
      assert.equal(panel.style.translate, '0 4px');

      const last = latest();
      stop?.();
      assert.equal(last.target, undefined);
      rect = new window.DOMRect(120, 200, 40, 30);
      last.emit(0);
      assert.equal(latest(), last);
      assert.equal(panel.style.top, '138px');
    } finally {
      mutations.disconnect();
      stop?.();
    }
  });
});

test('observeMove handles initial clipping and motion before the first delivery', () => {
  withIntersectionObserver((latest) => {
    const trigger = document.createElement('button');
    let x = 100;
    trigger.getBoundingClientRect = () => new window.DOMRect(x, 200, 40, 30);
    const moves: number[] = [];
    const stop = observeMove(trigger, (rect) => moves.push(rect.x));
    try {
      x = 110;
      latest().emit(0.5);
      const moved = latest();
      moved.emit(0.5);
      const clipped = latest();
      assert.notEqual(clipped, moved);
      clipped.emit(0.5);
      assert.equal(latest(), clipped);
      assert.deepEqual(moves, [110]);
      x = 150;
      clipped.emit(0);
      assert.deepEqual(moves, [110, 150]);
    } finally {
      stop?.();
    }
  });
});

test('trackPosition refits the observation area after trigger and viewport resizes', () => {
  withIntersectionObserver((latest) => {
    const trigger = document.createElement('button');
    const panel = document.createElement('div');
    let width = 80;
    trigger.getBoundingClientRect = () => new window.DOMRect(100, 200, width, 30);
    const stop = trackPosition(trigger, panel);
    try {
      const first = latest();
      width = 40;
      window.dispatchEvent(new window.Event('scroll'));
      const smaller = latest();
      assert.equal(first.target, undefined);
      assert.notEqual(smaller.options.rootMargin, first.options.rootMargin);
      window.dispatchEvent(new window.Event('resize'));
      assert.equal(smaller.target, undefined);
      assert.equal(latest().target, trigger);
    } finally {
      stop?.();
    }
  });
});
