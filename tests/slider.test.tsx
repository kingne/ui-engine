import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { Slider, useSlider } from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { Slider as StyledSlider } from '../registry/ui/slider';
import { ServerSlider } from './fixtures/ssr-slider';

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

// Use the native setter to simulate a browser change outside React's value tracker.
async function move(node: HTMLInputElement, value: number) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
  assert.ok(setter);
  await act(async () => {
    setter.call(node, String(value));
    node.dispatchEvent(new window.Event('input', { bubbles: true }));
  });
}

test('uncontrolled range forwards the native input, honors cancellation and reports numeric steps once', async () => {
  const ref = createRef<HTMLInputElement>();
  const log: string[] = [];
  let cancel = true;
  const view = (initial: number) => (
    <label htmlFor="gain">
      Gain
      <Slider
        id="gain"
        ref={ref}
        min={-2}
        max={2}
        step={0.25}
        defaultValue={initial}
        onChange={(event) => {
          log.push(`change ${event.currentTarget.value}`);
          if (cancel) event.preventDefault();
        }}
        onValueChange={(next) => log.push(`value ${next}`)}
      />
    </label>
  );
  await render(view(0));
  const input = ref.current;
  assert.ok(input && input.labels?.[0]?.htmlFor === input.id);
  assert.deepEqual(
    [input.type, input.min, input.max, input.step, input.value],
    ['range', '-2', '2', '0.25', '0'],
  );
  assert.equal(input.dataset.uiMotion, undefined);
  await move(input, 0.25);
  assert.equal(input.value, '0');
  cancel = false;
  await move(input, 0.25);
  await move(input, 0.25);
  await move(input, -1.5);
  await render(view(2));
  assert.equal(input.value, '-1.5');
  assert.deepEqual(log, ['change 0.25', 'change 0.25', 'value 0.25', 'change -1.5', 'value -1.5']);
});

test('external form reset updates FormData immediately and permits the same next step again', async () => {
  const log: number[] = [];
  let cancel = true;
  await render(
    <>
      <form
        id="settings"
        onReset={(e) => {
          if (cancel) e.preventDefault();
        }}
      />
      <Slider
        form="settings"
        name="speed"
        min={0.5}
        max={2}
        step={0.25}
        defaultValue={1}
        onValueChange={(next) => log.push(next)}
      />
      <Slider
        form="settings"
        name="volume"
        disabled
        defaultValue={60}
        onValueChange={() => assert.fail()}
      />
    </>,
  );
  const form = host.querySelector('form');
  const [speed, volume] = host.querySelectorAll('input');
  assert.ok(form && speed && volume);
  assert.ok(volume.disabled && volume.hasAttribute('data-disabled'));
  const data = () => Array.from(new window.FormData(form));
  await move(speed, 1.25);
  await act(async () => form.reset());
  assert.deepEqual(data(), [['speed', '1.25']]);
  cancel = false;
  await act(async () => {
    form.reset();
    assert.deepEqual(data(), [['speed', '1']]);
  });
  await move(speed, 1.25);
  assert.deepEqual(log, [1.25, 1.25]);
});

test('controlled changes are requests and native reset follows the last accepted value', async () => {
  const log: number[] = [];
  const view = (value: number) => (
    <form>
      <Slider
        name="offset"
        min={-10}
        max={10}
        step={2}
        value={value}
        onValueChange={(next) => log.push(next)}
      />
    </form>
  );
  await render(view(0));
  const form = host.querySelector('form');
  const input = host.querySelector('input');
  assert.ok(form && input);
  await move(input, 2);
  assert.equal(input.value, '0');
  await move(input, 2);
  await render(view(2));
  await act(async () => {
    form.reset();
    assert.equal(new window.FormData(form).get('offset'), '2');
  });
  await render(view(-20));
  assert.equal(input.value, '-10');
  assert.deepEqual(log, [2, 2]);
});

test('the default is a snapped midpoint and the last reachable step never exceeds max', async () => {
  await render(
    <>
      <Slider />
      <Slider min={2} max={11} step={3} />
      <Slider min={2} max={10} step={3} defaultValue={100} />
      <Slider min={-1} max={1} step={0.1} defaultValue={-0.65} />
      <Slider min={1} max={2} step={0.1} defaultValue={1.15} />
      <Slider min={0} max={0.3} step={0.1} defaultValue={0.3} />
      <Slider min={5} max={5} />
      <Slider min={0} max={1e-6} step={1e-7} defaultValue={3.1e-7} />
    </>,
  );
  assert.deepEqual(
    Array.from(host.querySelectorAll('input'), (node) => node.valueAsNumber),
    [50, 8, 8, -0.6, 1.2, 0.3, 5, 3e-7],
  );
});

test('a rounding correction cannot move a large exact value on every render', async () => {
  const min = 10 ** 16;
  await render(<Slider min={min} max={min + 100} step={2} defaultValue={min + 8} />);
  assert.equal(host.querySelector('input')?.valueAsNumber, min + 8);
});

test('range changes clamp the local value without callbacks and reset uses the mount default', async () => {
  const log: number[] = [];
  const view = (max: number, step: number, initial: number, disabled = false) => (
    <form>
      <Slider
        min={0}
        max={max}
        step={step}
        defaultValue={initial}
        disabled={disabled}
        onValueChange={(next) => log.push(next)}
      />
    </form>
  );
  await render(view(100, 1, 40));
  const form = host.querySelector('form');
  const input = host.querySelector('input');
  assert.ok(form && input);
  await move(input, 92);
  await render(view(63, 10, 30));
  assert.equal(input.value, '60');
  await render(view(100, 1, 20, true));
  assert.equal(input.value, '60');
  await act(async () => form.reset());
  assert.equal(input.value, '40');
  await render(view(100, 1, 20));
  assert.equal(input.value, '40');
  assert.deepEqual(log, [92]);
});

function Actions({ log, disabled }: { log: number[]; disabled: boolean }) {
  const slider = useSlider({
    min: -0.1,
    max: 0.35,
    step: 0.1,
    defaultValue: 0,
    disabled,
    onValueChange: (next) => log.push(next),
  });
  return (
    <button
      type="button"
      onClick={() => {
        slider.increment();
        slider.increment();
        slider.increment();
        slider.increment();
        slider.decrement();
        slider.setValue(-5);
        slider.setValue(Number.NaN);
        slider.decrement();
        slider.reset();
      }}
    >
      {slider.value}
    </button>
  );
}

test('hook actions read fresh steps, ignore repeated and disabled requests and reset silently', async () => {
  const log: number[] = [];
  await render(<Actions disabled={false} log={log} />);
  await act(async () => host.querySelector('button')?.click());
  assert.deepEqual(log, [0.1, 0.2, 0.3, 0.2, -0.1]);
  assert.equal(host.textContent, '0');
  await render(<Actions disabled log={log} />);
  await act(async () => host.querySelector('button')?.click());
  assert.deepEqual(log, [0.1, 0.2, 0.3, 0.2, -0.1]);
});

test('moving the slider to another form detaches its previous reset listener', async () => {
  const view = (form: string) => (
    <>
      <form id="one" />
      <form id="two" />
      <Slider form={form} defaultValue={10} />
    </>
  );
  await render(view('one'));
  const input = host.querySelector('input');
  const [one, two] = host.querySelectorAll('form');
  assert.ok(input && one && two);
  await move(input, 80);
  await render(view('two'));
  await act(async () => one.reset());
  assert.equal(input.value, '80');
  await act(async () => two.reset());
  assert.equal(input.value, '10');
});

test('invalid configurations fail early and mode cannot switch while mounted', async () => {
  assert.throws(() => renderToString(<Slider min={10} max={1} />), /bounds/);
  assert.throws(() => renderToString(<Slider max={Infinity} />), /bounds/);
  assert.throws(() => renderToString(<Slider defaultValue={Number.NaN} />), /finite/);
  assert.throws(() => renderToString(<Slider step={0} />), /positive/);
  assert.throws(() => renderToString(<Slider step={-1} />), /positive/);
  await render(<Slider defaultValue={0} />);
  await assert.rejects(render(<Slider value={0} onValueChange={() => {}} />), /cannot switch/);
});

test('SSR outputs usable native sliders and hydration preserves nodes, interactions and reset', async () => {
  const server = Bun.spawnSync([process.execPath, `${import.meta.dir}/fixtures/ssr-slider.tsx`]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const form = host.querySelector('form');
  const [speed, volume] = host.querySelectorAll('input');
  assert.ok(form && speed && volume);
  assert.equal(speed.type, 'range');
  assert.equal(speed.dataset.uiMotion, 'colors');
  assert.deepEqual(Array.from(new window.FormData(form)), [
    ['speed', '1.25'],
    ['volume', '0'],
  ]);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerSlider />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.ok(host.contains(speed) && host.contains(volume));
    await move(speed, 1.75);
    await move(volume, 20);
    assert.deepEqual(Array.from(new window.FormData(form)), [
      ['speed', '1.75'],
      ['volume', '0'],
    ]);
    await act(async () => form.reset());
    assert.equal(speed.value, '1.25');
  } finally {
    warnings.mockRestore();
  }
  for (const motion of ['none', 'custom']) {
    await render(<StyledSlider className="custom" data-ui-motion={motion} />);
    assert.equal(host.querySelector<HTMLInputElement>('input.custom')?.dataset.uiMotion, motion);
  }
});
