import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  PasswordInput,
  PasswordInputField,
  PasswordInputToggle,
  usePasswordInput,
} from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, type Ref, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { PasswordInput as StyledPasswordInput } from '../registry/ui/password-input';
import { ServerPasswordInput } from './fixtures/ssr-password-input';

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

function controls() {
  const input = host.querySelector('input');
  const button = host.querySelector('button');
  assert.ok(input && button);
  return { input, button };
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

test('reveal keeps the input, selection and form value without submitting or changing the password', async () => {
  const ref = createRef<HTMLInputElement>();
  const changes: string[] = [];
  let submits = 0;
  await render(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submits++;
      }}
    >
      <label htmlFor="secret">Secret</label>
      <PasswordInput
        id="secret"
        name="pwd"
        ref={ref}
        required
        pattern="[a-z]{3,8}"
        autoComplete="current-password"
        showLabel="Show"
        hideLabel="Hide"
        onValueChange={(next) => changes.push(next)}
      />
    </form>,
  );
  const { input, button } = controls();
  const form = input.form;
  assert.ok(form);
  assert.equal(input, ref.current);
  assert.equal(input.type, 'password');
  assert.equal(input.autocomplete, 'current-password');
  assert.equal(input.labels?.[0]?.textContent, 'Secret');
  assert.equal(button.type, 'button');
  assert.equal(button.getAttribute('aria-controls'), 'secret');
  assert.equal(button.textContent, 'Show');
  assert.equal(button.dataset.uiMotion, undefined);
  assert.equal(form.checkValidity(), false);
  await edit(input, 'sample');
  assert.ok(form.checkValidity());
  input.focus();
  input.setSelectionRange(1, 4);
  const down = new window.MouseEvent('mousedown', { bubbles: true, cancelable: true });
  button.dispatchEvent(down);
  assert.ok(down.defaultPrevented);
  await act(async () => button.click());
  assert.equal(input, controls().input);
  assert.equal(input.type, 'text');
  assert.equal(button.textContent, 'Hide');
  assert.equal(document.activeElement, input);
  assert.deepEqual([input.selectionStart, input.selectionEnd], [1, 4]);
  assert.deepEqual(Array.from(new window.FormData(form)), [['pwd', 'sample']]);
  button.focus();
  await act(async () => button.click());
  assert.equal(document.activeElement, button);
  assert.equal(input.type, 'password');
  assert.deepEqual(changes, ['sample']);
  assert.equal(submits, 0);
});

test('controlled edits can be cancelled or declined and reset never replaces the parent value', async () => {
  const changes: string[] = [];
  const view = (value: string) => (
    <form>
      <PasswordInput
        value={value}
        onValueChange={(next) => changes.push(next)}
        onChange={(event) => {
          if (event.currentTarget.value === 'cancel') event.preventDefault();
        }}
      />
    </form>
  );
  await render(view('old'));
  const { input, button } = controls();
  await edit(input, 'cancel');
  await edit(input, 'new');
  assert.deepEqual(changes, ['new']);
  assert.equal(input.value, 'old');
  await render(view('new'));
  await act(async () => button.click());
  assert.equal(input.value, 'new');
  await act(async () => input.form?.reset());
  assert.equal(input.type, 'password');
  assert.equal(input.value, 'new');
  assert.deepEqual(changes, ['new']);
});

test('external form reset respects cancellation, restores the mount default and hides the password', async () => {
  const view = (cancel: boolean) => (
    <>
      <form
        id="owner"
        onReset={(event) => {
          if (cancel) event.preventDefault();
        }}
      />
      <PasswordInput form="owner" defaultValue={cancel ? 'initial' : 'ignored'} />
    </>
  );
  await render(view(true));
  const { input, button } = controls();
  const form = input.form;
  assert.ok(form);
  await edit(input, 'edited');
  await act(async () => button.click());
  await act(async () => form.reset());
  assert.deepEqual([input.type, input.value], ['text', 'edited']);
  await render(view(false));
  await act(async () => form.reset());
  assert.deepEqual([input.type, input.value], ['password', 'initial']);
  await act(async () => {
    form.reset();
    root?.unmount();
    root = undefined;
  });
  assert.equal(host.childElementCount, 0);
});

test('read-only passwords can be inspected, disabling hides them and excludes submission', async () => {
  const view = (disabled: boolean) => (
    <form>
      <PasswordInput name="secret" readOnly disabled={disabled} defaultValue="demo" />
    </form>
  );
  await render(view(false));
  const { input, button } = controls();
  const form = input.form;
  assert.ok(form && input.readOnly);
  await edit(input, 'ignored');
  await act(async () => button.click());
  assert.equal(input.type, 'text');
  assert.equal(new window.FormData(form).get('secret'), 'demo');
  await render(view(true));
  assert.ok(input.disabled && button.disabled);
  assert.equal(input.type, 'password');
  assert.equal(new window.FormData(form).has('secret'), false);
  await render(view(false));
  assert.equal(input.type, 'password');
});

test('composition locks the toggle and publishes only the confirmed text', async () => {
  const changes: string[] = [];
  await render(<PasswordInput onValueChange={(value) => changes.push(value)} />);
  const { input, button } = controls();
  await act(async () => {
    input.dispatchEvent(new window.CompositionEvent('compositionstart', { bubbles: true }));
  });
  await edit(input, 'mi', true);
  assert.ok(button.disabled);
  await act(async () => button.click());
  assert.equal(input.type, 'password');
  assert.deepEqual(changes, []);
  await edit(input, '密', true);
  await act(async () => {
    input.dispatchEvent(new window.CompositionEvent('compositionend', { bubbles: true }));
  });
  assert.deepEqual(changes, ['密']);
  assert.equal(button.disabled, false);
});

function Parts({ cancel, ref }: { cancel: boolean; ref: Ref<HTMLButtonElement> }) {
  const password = usePasswordInput();
  return (
    <>
      <header>
        <PasswordInputToggle
          ref={ref}
          password={password}
          onClick={(event) => {
            if (cancel) event.preventDefault();
          }}
        >
          {password.visible ? 'Mask' : 'Reveal'}
        </PasswordInputToggle>
      </header>
      <section>
        <PasswordInputField aria-label="Secret" password={password} />
      </section>
      <PasswordInput aria-label="Repeat" />
    </>
  );
}

test('separate parts support custom labels, refs, click cancellation and independent instances', async () => {
  const ref = createRef<HTMLButtonElement>();
  await render(<Parts ref={ref} cancel />);
  const { input, button } = controls();
  const other = host.querySelectorAll('input')[1];
  assert.ok(other && other.id !== input.id);
  assert.equal(ref.current, button);
  assert.equal(button.getAttribute('aria-controls'), input.id);
  await act(async () => button.click());
  assert.equal(input.type, 'password');
  await render(<Parts ref={ref} cancel={false} />);
  await act(async () => button.click());
  assert.equal(input.type, 'text');
  assert.equal(button.textContent, 'Mask');
  assert.equal(other.type, 'password');
});

function Custom({ disabled }: { disabled: boolean }) {
  const password = usePasswordInput({ disabled, defaultValue: 'initial' });
  return (
    <>
      <button
        type="button"
        onClick={() => {
          password.setValue('changed');
          password.toggleVisibility();
          password.toggleVisibility();
        }}
      >
        Change
      </button>
      <button type="button" onClick={password.reset}>
        Reset
      </button>
      <output>
        {password.value}/{password.attributes.type}
      </output>
    </>
  );
}

test('hook actions use the latest values in a single turn and obey reset and disabled', async () => {
  await render(<Custom disabled={false} />);
  const [change, reset] = host.querySelectorAll('button');
  const output = host.querySelector('output');
  assert.ok(change && reset && output);
  await act(async () => change.click());
  assert.equal(output.value, 'changed/password');
  await act(async () => reset.click());
  assert.equal(output.value, 'initial/password');
  await render(<Custom disabled />);
  await act(async () => change.click());
  assert.equal(output.value, 'initial/password');
});

test('SSR and hydration keep the original masked nodes, IDs, motion overrides and interactions', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-password-input.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const { input, button } = controls();
  const second = host.querySelectorAll('input')[1];
  assert.ok(second && second.id !== input.id);
  assert.equal(input.type, 'password');
  assert.equal(button.getAttribute('aria-controls'), input.id);
  assert.equal(input.dataset.uiMotion, 'colors');
  assert.equal(second.dataset.uiMotion, 'none');
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerPasswordInput />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.equal(controls().input, input);
    assert.equal(controls().button, button);
    await edit(input, 'demo');
    await act(async () => button.click());
    assert.equal(input.type, 'text');
    assert.equal(second.type, 'password');
    assert.equal(input.value, 'demo');
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
  } finally {
    warnings.mockRestore();
  }
  await render(<StyledPasswordInput data-ui-motion="custom" />);
  assert.equal(controls().button.dataset.uiMotion, 'custom');
  assert.equal(controls().input.dataset.uiMotion, 'custom');
});
