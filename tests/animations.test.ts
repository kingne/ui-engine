import './dom';
import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { animateElement } from '../registry/animations/animate-element';
import { bindIndicatorMotion } from '../registry/animations/bind-indicator-motion';

class Playback extends window.EventTarget {
  playState = 'running';
  constructor(
    readonly frames: Keyframe[],
    readonly options: KeyframeAnimationOptions,
  ) {
    super();
  }
  cancel() {
    this.playState = 'idle';
    this.dispatchEvent(new window.Event('cancel'));
  }
  finish() {
    this.playState = 'finished';
    this.dispatchEvent(new window.Event('finish'));
  }
}

function setup() {
  const line = document.createElement('span');
  const animations: Playback[] = [];
  Object.defineProperty(line, 'animate', {
    value(frames: Keyframe[], options: KeyframeAnimationOptions) {
      const playback = new Playback(frames, options);
      animations.push(playback);
      return playback;
    },
  });
  async function measure(offset: number, size: number) {
    line.style.setProperty('--tabs-indicator-offset', `${offset}px`);
    line.style.setProperty('--tabs-indicator-size', `${size}px`);
    line.hidden = size === 0;
    await Promise.resolve();
  }
  return { line, animations, measure };
}

test('plain DOM playback returns the native handle and respects live reduced motion', () => {
  const { line, animations } = setup();
  const frames = [{ opacity: 0 }, { opacity: 1 }];
  const unsupported = document.createElement('div');
  assert.equal(animateElement(unsupported, frames, 150), null);
  assert.equal(bindIndicatorMotion(unsupported, 'horizontal'), undefined);

  const media = Object.assign(new window.EventTarget(), { matches: false });
  const original = Object.getOwnPropertyDescriptor(window, 'matchMedia');
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value(query: string) {
      assert.equal(query, '(prefers-reduced-motion: reduce)');
      return media;
    },
  });
  try {
    const finished = animateElement(line, frames, 150);
    assert.ok(finished);
    assert.equal(finished, animations[0]);
    finished.finish();
    const active = animateElement(line, frames, 150);
    assert.ok(active);
    media.matches = true;
    media.dispatchEvent(new window.Event('change'));
    assert.equal(active.playState, 'idle');
    assert.equal(finished.playState, 'finished');
    assert.equal(animateElement(line, frames, 150), null);
    assert.equal(animations.length, 2);
  } finally {
    if (original) Object.defineProperty(window, 'matchMedia', original);
    else Reflect.deleteProperty(window, 'matchMedia');
  }
});

test('horizontal motion starts once per geometry change and retargets from the rendered frame', async () => {
  const { line, animations, measure } = setup();
  await measure(4, 52);
  const dispose = bindIndicatorMotion(line, 'horizontal');
  await measure(4, 52);
  assert.equal(animations.length, 0);
  await measure(120, 85);
  assert.equal(animations.length, 1);
  const first = animations[0];
  assert.ok(first);
  assert.equal(first.options.duration, 200);
  assert.deepEqual(first.frames, [
    { translate: '4px 0px', width: '52px' },
    { translate: '120px 0px', width: '85px' },
  ]);
  // JSDOM has no compositor. Supply the values getComputedStyle would return mid-flight.
  line.style.translate = '60px';
  line.style.width = '68px';
  await measure(40, 72);
  assert.equal(first.playState, 'idle');
  assert.deepEqual(animations[1]?.frames, [
    { translate: '60px', width: '68px' },
    { translate: '40px 0px', width: '72px' },
  ]);
  dispose?.();
  assert.equal(animations[1]?.playState, 'idle');
  await measure(50, 80);
  assert.equal(animations.length, 2);
});

test('vertical motion handles resize, hiding and first visible measurement without a stale frame', async () => {
  const { line, animations, measure } = setup();
  line.hidden = true;
  const dispose = bindIndicatorMotion(line, 'vertical');
  await measure(8, 32);
  await measure(8, 44);
  assert.equal(animations.length, 1);
  assert.deepEqual(animations[0]?.frames, [
    { translate: '0px 8px', height: '32px' },
    { translate: '0px 8px', height: '44px' },
  ]);
  await measure(0, 0);
  assert.equal(animations[0]?.playState, 'idle');
  await measure(80, 36);
  assert.equal(animations.length, 1);
  await measure(12, 36);
  assert.deepEqual(animations[1]?.frames, [
    { translate: '0px 80px', height: '36px' },
    { translate: '0px 12px', height: '36px' },
  ]);
  dispose?.();
});
