import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { NumberInput, useNumberInput } from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { NumberInput as StyledNumberInput } from '../registry/ui/number-input';
import { ServerNumberInput } from './fixtures/ssr-number-input';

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
async function edit(node: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
  assert.ok(setter);
  await act(async () => {
    setter.call(node, value);
    node.dispatchEvent(new window.Event('input', { bubbles: true }));
  });
}

test('uncontrolled input distinguishes empty from zero and retains intermediate out-of-range numbers', async () => {
  const log: (number | null)[] = [];
  const ref = createRef<HTMLInputElement>();
  const view = (initial: number) => (
    <label htmlFor="qty">
      Quantity
      <NumberInput
        id="qty"
        ref={ref}
        min={10}
        max={50}
        step={2}
        required
        defaultValue={initial}
        onValueChange={(next) => log.push(next)}
      />
    </label>
  );
  await render(view(12));
  const input = ref.current;
  assert.ok(input && input.labels?.[0]?.htmlFor === input.id);
  assert.equal(input.type, 'number');
  assert.equal(input.dataset.uiMotion, undefined);
  await edit(input, '');
  assert.ok(input.validity.valueMissing);
  await edit(input, '0');
  assert.equal(input.value, '0');
  await edit(input, '2');
  assert.ok(input.validity.rangeUnderflow);
  await edit(input, '21');
  assert.ok(input.validity.stepMismatch);
  await edit(input, '52');
  assert.ok(input.validity.rangeOverflow);
  await edit(input, '24');
  assert.ok(input.checkValidity());
  await render(view(32));
  assert.equal(input.value, '24');
  assert.deepEqual(log, [null, 0, 2, 21, 52, 24]);
});

test('controlled requests can be declined and reset keeps the latest prop even with focus', async () => {
  const log: (number | null)[] = [];
  const view = (value: number | null) => (
    <form>
      <NumberInput min={-10} value={value} name="n" step="any" onValueChange={(v) => log.push(v)} />
    </form>
  );
  await render(view(null));
  const input = host.querySelector('input');
  const form = host.querySelector('form');
  assert.ok(input && form);
  input.focus();
  await edit(input, '0');
  assert.equal(input.value, '');
  await render(view(0));
  await edit(input, '');
  assert.equal(input.value, '0');
  await render(view(-2.75));
  await act(async () => {
    form.reset();
    assert.equal(new window.FormData(form).get('n'), '-2.75');
  });
  assert.equal(input.value, '-2.75');
  assert.ok(input.checkValidity());
  assert.deepEqual(log, [0, null]);
});

test('native change cancellation runs before a numeric request and subsequent edits still work', async () => {
  const events: string[] = [];
  let cancel = true;
  await render(
    <NumberInput
      defaultValue={1}
      onChange={(event) => {
        events.push(`change ${event.currentTarget.value}`);
        if (cancel) event.preventDefault();
      }}
      onValueChange={(next) => events.push(`value ${next}`)}
    />,
  );
  const input = host.querySelector('input');
  assert.ok(input);
  await edit(input, '2');
  assert.equal(input.value, '1');
  cancel = false;
  await edit(input, '2');
  await edit(input, '2');
  assert.equal(input.value, '2');
  assert.deepEqual(events, ['change 2', 'change 2', 'value 2']);
});

test('external forms can cancel reset and submit readonly values but omit disabled inputs', async () => {
  let cancel = true;
  const log: (number | null)[] = [];
  await render(
    <>
      <form
        id="order"
        onReset={(e) => {
          if (cancel) e.preventDefault();
        }}
      />
      <NumberInput
        name="quantity"
        form="order"
        defaultValue={3}
        onValueChange={(v) => log.push(v)}
      />
      <NumberInput
        name="tax"
        form="order"
        defaultValue={0}
        readOnly
        onValueChange={() => assert.fail()}
      />
      <NumberInput
        name="bonus"
        form="order"
        defaultValue={5}
        disabled
        onValueChange={() => assert.fail()}
      />
    </>,
  );
  const [input, tax, bonus] = host.querySelectorAll('input');
  const form = host.querySelector('form');
  assert.ok(input && tax && bonus && form);
  assert.ok(tax.readOnly && tax.hasAttribute('data-readonly'));
  assert.ok(bonus.disabled && bonus.hasAttribute('data-disabled'));
  await edit(input, '4');
  await act(async () => form.reset());
  assert.equal(input.value, '4');
  cancel = false;
  await act(async () => {
    form.reset();
    assert.deepEqual(Array.from(new window.FormData(form)), [
      ['quantity', '3'],
      ['tax', '0'],
    ]);
  });
  await edit(input, '4');
  assert.deepEqual(log, [4, 4]);
});

function Actions({ log, locked }: { log: (number | null)[]; locked: boolean }) {
  const number = useNumberInput({
    readOnly: locked,
    defaultValue: 1,
    onValueChange: (v) => log.push(v),
  });
  return (
    <button
      type="button"
      onClick={() => {
        number.setValue(2);
        number.setValue(2);
        number.setValue(Infinity);
        number.clear();
        number.clear();
        number.setValue(0);
        number.reset();
      }}
    >
      {number.value}
    </button>
  );
}

test('hook-only actions use the latest state, skip duplicates and reset without a notification', async () => {
  const log: (number | null)[] = [];
  await render(<Actions log={log} locked={false} />);
  await act(async () => host.querySelector('button')?.click());
  assert.equal(host.textContent, '1');
  await render(<Actions log={log} locked />);
  await act(async () => host.querySelector('button')?.click());
  assert.deepEqual(log, [2, null, 0]);
});

test('invalid configurations fail early and controlled mode stays fixed', async () => {
  assert.throws(() => renderToString(<NumberInput min={3} max={2} />), /bounds/);
  assert.throws(() => renderToString(<NumberInput max={Infinity} />), /bounds/);
  assert.throws(() => renderToString(<NumberInput step={0} />), /positive/);
  assert.throws(() => renderToString(<NumberInput defaultValue={NaN} />), /finite/);
  await render(<NumberInput value={null} onValueChange={() => {}} />);
  await assert.rejects(render(<NumberInput />), /cannot switch/);
});

test('SSR and hydration preserve empty and zero values, element identity and reset', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-number-input.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const [weight, extra] = host.querySelectorAll('input');
  const form = host.querySelector('form');
  assert.ok(weight && extra && form);
  assert.equal(weight.labels?.[0]?.htmlFor, weight.id);
  assert.equal(weight.dataset.uiMotion, 'colors');
  assert.deepEqual(Array.from(new window.FormData(form)), [
    ['weight', '0'],
    ['extra', ''],
  ]);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerNumberInput />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.ok(host.contains(weight) && host.contains(extra));
    await edit(weight, '0.25');
    await edit(extra, '2');
    assert.deepEqual(Array.from(new window.FormData(form)), [
      ['weight', '0.25'],
      ['extra', ''],
    ]);
    await act(async () => form.reset());
    assert.equal(weight.value, '0');
  } finally {
    warnings.mockRestore();
  }
  for (const motion of ['none', 'custom']) {
    await render(<StyledNumberInput data-ui-motion={motion} />);
    assert.equal(host.querySelector('input')?.dataset.uiMotion, motion);
  }
});
