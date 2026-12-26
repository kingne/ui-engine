import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { OtpInput, useOtpInput } from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { OtpInput as StyledOtpInput } from '../registry/ui/otp-input';
import { ServerOtpInput } from './fixtures/ssr-otp-input';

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

async function edit(input: HTMLInputElement, value: string, isComposing = false) {
  await act(async () => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
    assert.ok(setter);
    setter.call(input, value);
    input.dispatchEvent(
      new window.InputEvent('input', { bubbles: true, cancelable: true, isComposing }),
    );
  });
}

async function paste(input: HTMLInputElement, text: string) {
  const event = new window.Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    value: { getData: (type: string) => (type === 'text/plain' ? text : '') },
  });
  await act(async () => {
    input.dispatchEvent(event);
  });
  return event;
}

test('a single native textbox keeps leading zeros, validates exact length and submits one value', async () => {
  const ref = createRef<HTMLInputElement>();
  const changes: string[] = [];
  await render(
    <form>
      <label htmlFor="code">验证码</label>
      <OtpInput
        id="code"
        name="otp"
        required
        ref={ref}
        onValueChange={(next) => changes.push(next)}
      />
    </form>,
  );
  const input = field();
  const form = input.form;
  assert.ok(form);
  assert.equal(input, ref.current);
  assert.equal(input.type, 'text');
  assert.equal(input.inputMode, 'numeric');
  assert.equal(input.autocomplete, 'one-time-code');
  assert.equal(input.maxLength, 6);
  assert.equal(input.labels?.[0]?.textContent, '验证码');
  assert.equal(input.dataset.uiMotion, undefined);
  assert.ok(input.validity.valueMissing);
  await edit(input, '０a1');
  assert.equal(input.value, '01');
  assert.ok(input.validity.patternMismatch);
  assert.ok(!input.hasAttribute('data-complete'));
  await edit(input, '01-23456');
  assert.ok(form.checkValidity());
  assert.ok(input.hasAttribute('data-complete'));
  assert.deepEqual(Array.from(new window.FormData(form)), [['otp', '012345']]);
  await edit(input, '0123456');
  assert.deepEqual(changes, ['01', '012345']);
});

test('paste strips separators before limiting length and only replaces the selected range', async () => {
  const changes: string[] = [];
  await render(<OtpInput onValueChange={(next) => changes.push(next)} />);
  const input = field();
  input.focus();
  assert.ok((await paste(input, ' ０１２-３ ４５\n6')).defaultPrevented);
  assert.equal(input.value, '012345');
  input.setSelectionRange(2, 4);
  await paste(input, '９-８7');
  assert.equal(input.value, '019845');
  assert.deepEqual([input.selectionStart, input.selectionEnd], [4, 4]);
  await paste(input, '3');
  input.setSelectionRange(1, 3);
  await paste(input, 'abc');
  assert.deepEqual([input.selectionStart, input.selectionEnd], [1, 3]);
  assert.deepEqual(changes, ['012345', '019845']);
});

test('controlled requests can be declined and event cancellation runs before default editing', async () => {
  const changes: string[] = [];
  const view = (value: string, cancel = false) => (
    <OtpInput
      length={4}
      autoComplete="off"
      value={value}
      onValueChange={(next) => changes.push(next)}
      onChange={(event) => {
        if (cancel) event.preventDefault();
      }}
      onPaste={(event) => {
        if (cancel) event.preventDefault();
      }}
    />
  );
  await render(view('03', true));
  const input = field();
  assert.equal(input.autocomplete, 'off');
  await edit(input, '033');
  await paste(input, '45');
  assert.deepEqual(changes, []);
  await render(view('03'));
  input.setSelectionRange(1, 2);
  await paste(input, '7-89');
  assert.equal(input.value, '03');
  assert.deepEqual([input.selectionStart, input.selectionEnd], [1, 2]);
  await edit(input, '0304');
  assert.equal(input.value, '03');
  assert.deepEqual(changes, ['0789', '0304']);
  await render(view('0304'));
  assert.equal(input.value, '0304');
  assert.ok(input.hasAttribute('data-complete'));
});

test('rejecting a letter before the edit preserves the selection', async () => {
  await render(<OtpInput defaultValue="1234" />);
  const input = field();
  input.focus();
  input.setSelectionRange(1, 3);
  for (const key of ['a', '5']) {
    const event = new window.KeyboardEvent('keypress', {
      key,
      charCode: key.charCodeAt(0),
      which: key.charCodeAt(0),
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(event);
    assert.equal(event.defaultPrevented, key === 'a');
  }
  assert.deepEqual([input.selectionStart, input.selectionEnd], [1, 3]);
});

test('IME drafts stay editable until the final digits are confirmed', async () => {
  const changes: string[] = [];
  await render(<OtpInput length={2} onValueChange={(next) => changes.push(next)} />);
  const input = field();
  await act(async () => {
    input.dispatchEvent(new window.CompositionEvent('compositionstart', { bubbles: true }));
  });
  await edit(input, 'yi', true);
  await paste(input, '33');
  assert.equal(input.value, 'yi');
  assert.ok(input.hasAttribute('data-composing'));
  assert.ok(!input.hasAttribute('data-complete'));
  await edit(input, '１２', true);
  assert.deepEqual(changes, []);
  await act(async () => {
    input.dispatchEvent(new window.CompositionEvent('compositionend', { bubbles: true }));
  });
  assert.equal(input.value, '12');
  assert.ok(input.hasAttribute('data-complete'));
  assert.deepEqual(changes, ['12']);
});

test('disabled and read-only fields block changes and follow native form submission', async () => {
  const changes: string[] = [];
  await render(
    <form>
      <OtpInput
        disabled
        name="disabled"
        defaultValue="01"
        onValueChange={(next) => changes.push(next)}
      />
      <OtpInput
        readOnly
        name="readonly"
        defaultValue="02"
        onValueChange={(next) => changes.push(next)}
      />
    </form>,
  );
  const form = field().form;
  assert.ok(form);
  for (const input of host.querySelectorAll('input')) {
    await paste(input, '23');
    await edit(input, '34');
  }
  assert.deepEqual(changes, []);
  assert.deepEqual(Array.from(new window.FormData(form)), [['readonly', '02']]);
});

test('an external form reset respects cancellation, the initial default and the controlled parent', async () => {
  const changes: string[] = [];
  const view = (cancel: boolean) => (
    <>
      <form
        id="owner"
        onReset={(event) => {
          if (cancel) event.preventDefault();
        }}
      />
      <OtpInput
        name="first"
        form="owner"
        defaultValue={cancel ? '０-１' : '222'}
        onValueChange={(next) => changes.push(next)}
      />
      <OtpInput
        name="second"
        form="owner"
        value="4321"
        length={4}
        onValueChange={(next) => changes.push(next)}
      />
    </>
  );
  await render(view(true));
  const input = field();
  const form = input.form;
  assert.ok(form);
  await edit(input, '009');
  await act(async () => form.reset());
  assert.equal(input.value, '009');
  await render(view(false));
  await act(async () => form.reset());
  assert.deepEqual(Array.from(new window.FormData(form)), [
    ['first', '01'],
    ['second', '4321'],
  ]);
  assert.deepEqual(changes, ['009']);
});

function Actions({ log }: { log: string[] }) {
  const otp = useOtpInput({
    length: 4,
    defaultValue: '０1',
    onValueChange: (next) => log.push(next),
  });
  return (
    <>
      <button
        type="button"
        onClick={() => {
          otp.clear();
          otp.setValue('０1-23 4');
          otp.setValue('0123');
        }}
      >
        Fill
      </button>
      <button type="button" onClick={otp.reset}>
        Reset
      </button>
      <output>
        {otp.value}/{String(otp.complete)}
      </output>
    </>
  );
}

test('hook actions filter once per change, read the latest state and reset without notifying', async () => {
  const log: string[] = [];
  await render(<Actions log={log} />);
  const [fill, reset] = host.querySelectorAll('button');
  const output = host.querySelector('output');
  assert.ok(fill && reset && output);
  assert.equal(output.value, '01/false');
  await act(async () => fill.click());
  assert.equal(output.value, '0123/true');
  assert.deepEqual(log, ['', '0123']);
  await act(async () => reset.click());
  assert.equal(output.value, '01/false');
  assert.deepEqual(log, ['', '0123']);
});

test('invalid lengths and switching control mode fail explicitly', async () => {
  await assert.rejects(render(<OtpInput length={0} />), /positive integer/);
  await assert.rejects(render(<OtpInput length={2.5} />), /positive integer/);
  await render(<OtpInput value="" onValueChange={() => {}} />);
  await assert.rejects(render(<OtpInput />), /cannot switch/);
});

test('SSR and hydration reuse both inputs and support editing, motion overrides and reset', async () => {
  const server = Bun.spawnSync([process.execPath, `${import.meta.dir}/fixtures/ssr-otp-input.tsx`]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const [first, second] = host.querySelectorAll('input');
  assert.ok(first && second);
  assert.equal(first.value, '012345');
  assert.equal(first.dataset.uiMotion, 'colors');
  assert.equal(second.dataset.uiMotion, 'none');
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerOtpInput />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.equal(field(), first);
    assert.equal(host.querySelectorAll('input')[1], second);
    await edit(first, '02');
    await paste(first, '3 45-6');
    assert.equal(first.value, '023456');
    assert.equal(second.value, '07');
    await act(async () => first.form?.reset());
    assert.equal(first.value, '012345');
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
  } finally {
    warnings.mockRestore();
  }
  await render(<StyledOtpInput data-ui-motion="custom" />);
  assert.equal(field().dataset.uiMotion, 'custom');
});
