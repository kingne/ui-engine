import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { DateInput, useDateInput } from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { DateInput as StyledDateInput } from '../registry/ui/date-input';
import { ServerDateInput } from './fixtures/ssr-date-input';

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

function field() {
  const input = host.querySelector('input');
  assert.ok(input);
  return input;
}

async function edit(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
  assert.ok(setter);
  await act(async () => {
    setter.call(input, value);
    input.dispatchEvent(new window.Event('input', { bubbles: true, cancelable: true }));
  });
}

test('native required, range and step constraints preserve editable dates and submit a calendar string', async () => {
  const ref = createRef<HTMLInputElement>();
  const changes: string[] = [];
  await render(
    <form>
      <label htmlFor="date">Workshop</label>
      <DateInput
        id="date"
        ref={ref}
        name="workshop"
        required
        min="2027-03-03"
        max="2027-03-31"
        step={7}
        onValueChange={(next) => changes.push(next)}
      />
    </form>,
  );
  const input = field();
  const form = input.form;
  assert.ok(form);
  assert.equal(input, ref.current);
  assert.equal(input.type, 'date');
  assert.equal(input.labels?.[0]?.textContent, 'Workshop');
  assert.equal(input.dataset.uiMotion, undefined);
  assert.ok(input.validity.valueMissing);
  await edit(input, '2027-02-24');
  assert.ok(input.validity.rangeUnderflow);
  await edit(input, '2027-04-07');
  assert.ok(input.validity.rangeOverflow);
  await edit(input, '2027-03-11');
  assert.ok(input.validity.stepMismatch);
  assert.equal(input.value, '2027-03-11');
  await edit(input, '2027-03-17');
  assert.ok(form.checkValidity());
  assert.deepEqual(Array.from(new window.FormData(form)), [['workshop', '2027-03-17']]);
  await edit(input, '');
  assert.equal(new window.FormData(form).get('workshop'), '');
  assert.ok(input.validity.valueMissing);
  assert.deepEqual(changes, ['2027-02-24', '2027-04-07', '2027-03-11', '2027-03-17', '']);
});

test('controlled requests follow the native handler and may be cancelled or declined', async () => {
  const log: string[] = [];
  const view = (value: string) => (
    <DateInput
      value={value}
      onChange={(event) => {
        log.push('change');
        if (event.currentTarget.value === '2028-02-28') event.preventDefault();
      }}
      onValueChange={(next) => log.push(next)}
    />
  );
  await render(view(''));
  const input = field();
  await edit(input, '2028-02-28');
  assert.deepEqual(log, ['change']);
  assert.equal(input.value, '');
  await edit(input, '2028-02-29');
  assert.equal(input.value, '');
  await render(view('2028-02-29'));
  await edit(input, '');
  assert.equal(input.value, '2028-02-29');
  assert.deepEqual(log, ['change', 'change', '2028-02-29', 'change', '']);
});

test('changing bounds revalidates the same node without overwriting the value or notifying', async () => {
  const log: string[] = [];
  const view = (min: string) => (
    <DateInput
      min={min}
      step="any"
      defaultValue="2028-03-01"
      onValueChange={(next) => log.push(next)}
    />
  );
  await render(view('2028-02-29'));
  const input = field();
  assert.ok(input.checkValidity());
  await render(view('2028-03-02'));
  assert.equal(input, field());
  assert.ok(input.validity.rangeUnderflow);
  assert.equal(input.value, '2028-03-01');
  assert.deepEqual(log, []);
});

test('read-only dates are submitted and disabled dates are excluded, neither can be edited', async () => {
  const changes: string[] = [];
  await render(
    <form>
      <DateInput
        disabled
        name="disabled"
        defaultValue="2027-03-01"
        onValueChange={(next) => changes.push(next)}
      />
      <DateInput
        readOnly
        name="readonly"
        defaultValue="2027-03-02"
        onValueChange={(next) => changes.push(next)}
      />
    </form>,
  );
  const form = field().form;
  assert.ok(form);
  const [disabled, readOnly] = host.querySelectorAll('input');
  assert.ok(disabled?.disabled && disabled.hasAttribute('data-disabled'));
  assert.ok(readOnly?.readOnly && readOnly.hasAttribute('data-readonly'));
  await edit(disabled, '2027-03-03');
  await edit(readOnly, '');
  assert.deepEqual(changes, []);
  assert.deepEqual(Array.from(new window.FormData(form)), [['readonly', '2027-03-02']]);
});

test('external form reset respects cancellation, the original default and current controlled value', async () => {
  const changes: string[] = [];
  const view = (cancel: boolean) => (
    <>
      <form
        id="owner"
        onReset={(event) => {
          if (cancel) event.preventDefault();
        }}
      />
      <DateInput
        form="owner"
        name="from"
        defaultValue={cancel ? '2028-02-29' : '2028-03-01'}
        onValueChange={(next) => changes.push(next)}
      />
      <DateInput
        form="owner"
        name="to"
        value={cancel ? '2028-03-05' : '2028-03-09'}
        onValueChange={(next) => changes.push(next)}
      />
    </>
  );
  await render(view(true));
  const input = field();
  const form = input.form;
  assert.ok(form);
  await edit(input, '2028-03-02');
  await act(async () => form.reset());
  assert.equal(input.value, '2028-03-02');
  await render(view(false));
  await act(async () => form.reset());
  assert.deepEqual(Array.from(new window.FormData(form)), [
    ['from', '2028-02-29'],
    ['to', '2028-03-09'],
  ]);
  assert.deepEqual(changes, ['2028-03-02']);
  await edit(input, '2028-03-02');
  assert.deepEqual(changes, ['2028-03-02', '2028-03-02']);
});

function Actions({ log }: { log: string[] }) {
  const date = useDateInput({
    defaultValue: '0001-01-01',
    onValueChange: (next) => log.push(next),
  });
  return (
    <>
      <button
        type="button"
        onClick={() => {
          date.clear();
          date.setValue('1900-02-29');
          date.setValue('2000-02-29');
          date.setValue('2000-02-29');
          date.setValue('2027-04-31');
        }}
      >
        Change
      </button>
      <button type="button" onClick={date.reset}>
        Reset
      </button>
      <output>{date.value}</output>
    </>
  );
}

test('hook actions read consecutive writes, ignore impossible dates and reset without notifying', async () => {
  const log: string[] = [];
  await render(<Actions log={log} />);
  const [change, reset] = host.querySelectorAll('button');
  const output = host.querySelector('output');
  assert.ok(change && reset && output);
  await act(async () => change.click());
  assert.equal(output.value, '2000-02-29');
  await act(async () => reset.click());
  assert.equal(output.value, '0001-01-01');
  assert.deepEqual(log, ['', '2000-02-29']);
});

test('invalid date configuration and switching modes fail explicitly', async () => {
  for (const value of [
    '0000-01-01',
    '2027-02-29',
    '2028-2-29',
    '2028-13-01',
    '2028-03-00',
    '2028-02-29T00:00Z',
  ]) {
    await assert.rejects(render(<DateInput defaultValue={value} />), /YYYY-MM-DD/);
  }
  await assert.rejects(
    render(<DateInput value="2027-04-31" onValueChange={() => {}} />),
    /YYYY-MM-DD/,
  );
  await assert.rejects(render(<DateInput min="2028-03-01" max="2028-02-29" />), /bounds/);
  await assert.rejects(render(<DateInput min="2028-02-30" />), /bounds/);
  for (const step of [0, -1, 1.5, NaN, Infinity]) {
    await assert.rejects(render(<DateInput step={step} />), /step/);
  }
  await render(<DateInput value="" onValueChange={() => {}} />);
  await assert.rejects(render(<DateInput />), /cannot switch/);
});

test('SSR and hydration preserve dates across time zones, reuse nodes and enable edits and reset', async () => {
  const server = Bun.spawnSync(
    [process.execPath, `${import.meta.dir}/fixtures/ssr-date-input.tsx`],
    {
      env: { ...process.env, TZ: 'Pacific/Kiritimati' },
    },
  );
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const [first, second] = host.querySelectorAll('input');
  assert.ok(first && second);
  assert.equal(first.value, '2028-02-29');
  assert.equal(first.dataset.uiMotion, 'colors');
  assert.equal(second.dataset.uiMotion, 'none');
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerDateInput />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.equal(field(), first);
    assert.equal(host.querySelectorAll('input')[1], second);
    assert.equal(first.value, '2028-02-29');
    await edit(first, '2028-02-28');
    assert.equal(first.value, '2028-02-28');
    assert.equal(second.value, '');
    await act(async () => first.form?.reset());
    assert.equal(first.value, '2028-02-29');
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
  } finally {
    warnings.mockRestore();
  }
  await render(<StyledDateInput data-ui-motion="custom" />);
  assert.equal(field().dataset.uiMotion, 'custom');
});
