import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { Checkbox, type CheckboxState, useCheckbox } from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode, useState } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { ServerCheckbox } from './fixtures/ssr-checkbox';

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

function expectState(input: HTMLInputElement, state: CheckboxState) {
  assert.equal(input.checked, state === true);
  assert.equal(input.indeterminate, state === 'indeterminate');
  assert.equal(input.hasAttribute('data-checked'), state === true);
  assert.equal(input.hasAttribute('data-indeterminate'), state === 'indeterminate');
}

test('labels activate the native checkbox once, moving from mixed to checked to unchecked', async () => {
  const ref = createRef<HTMLInputElement>();
  const log: string[] = [];
  const view = (initial: CheckboxState) => (
    <label htmlFor="pages">
      <Checkbox
        id="pages"
        ref={ref}
        defaultChecked={initial}
        onClick={() => log.push('click')}
        onChange={(e) => log.push(`change ${e.currentTarget.checked}`)}
        onCheckedChange={(next) => log.push(`checked ${next}`)}
      />
      Select pages
    </label>
  );
  await render(view('indeterminate'));
  const input = ref.current;
  const label = host.querySelector('label');
  assert.ok(input && label);
  assert.equal(input.type, 'checkbox');
  assert.equal(input.hasAttribute('role'), false);
  expectState(input, 'indeterminate');
  await act(async () => label.click());
  expectState(input, true);
  assert.deepEqual(log, ['click', 'change true', 'checked true']);
  await act(async () => input.click());
  expectState(input, false);
  await render(view(true));
  expectState(input, false);
  await render(null);
  assert.equal(ref.current, null);
});

test('a controlled parent may decline changes without losing the native mixed flag', async () => {
  const log: CheckboxState[] = [];
  const view = (checked: CheckboxState) => (
    <form>
      <Checkbox checked={checked} name="all" onCheckedChange={(v) => log.push(v)} />
    </form>
  );
  await render(view('indeterminate'));
  const input = host.querySelector('input');
  const form = host.querySelector('form');
  assert.ok(input && form);
  await act(async () => input.click());
  expectState(input, 'indeterminate');
  await act(async () => input.click());
  expectState(input, 'indeterminate');
  assert.deepEqual(log, [true, true]);
  await render(view(true));
  await act(async () => input.click());
  expectState(input, true);
  await act(async () => form.reset());
  expectState(input, true);
  assert.equal(new window.FormData(form).get('all'), 'on');
  await render(view(false));
  expectState(input, false);
  await render(view('indeterminate'));
  await act(async () => form.reset());
  expectState(input, 'indeterminate');
  assert.equal(new window.FormData(form).has('all'), false);
  assert.deepEqual(log, [true, true, false]);
});

test('mixed and disabled inputs do not submit, required and external form resets follow native semantics', async () => {
  const log: CheckboxState[] = [];
  const view = (initial: CheckboxState) => (
    <>
      <form id="export">
        <Checkbox name="section" defaultChecked value="text" />
        <Checkbox name="section" defaultChecked disabled value="history" />
        <Checkbox name="section" value="comments" />
      </form>
      <Checkbox
        name="section"
        value="images"
        form="export"
        required
        defaultChecked={initial}
        onCheckedChange={(v) => log.push(v)}
      />
    </>
  );
  await render(view('indeterminate'));
  const form = host.querySelector('form');
  const [text, locked, comments, images] = host.querySelectorAll('input');
  assert.ok(form && text && locked && comments && images);
  const entries = () => new window.FormData(form).getAll('section');
  assert.deepEqual(entries(), ['text']);
  assert.equal(form.checkValidity(), false);
  assert.ok(locked.disabled && locked.hasAttribute('data-disabled'));
  await act(async () => locked.click());
  expectState(locked, true);
  await act(async () => images.click());
  await act(async () => text.click());
  await act(async () => comments.click());
  assert.equal(form.checkValidity(), true);
  assert.deepEqual(entries(), ['comments', 'images']);
  await render(view(false));
  form.addEventListener('reset', (e) => e.preventDefault(), { once: true });
  await act(async () => form.reset());
  assert.deepEqual(entries(), ['comments', 'images']);
  expectState(images, true);
  await act(async () => form.reset());
  expectState(images, 'indeterminate');
  expectState(text, true);
  expectState(comments, false);
  assert.deepEqual(entries(), ['text']);
  assert.equal(form.checkValidity(), false);
  assert.deepEqual(log, [true]);
  await act(async () => images.click());
  assert.deepEqual(log, [true, true]);
});

test('preventDefault in click or change preserves all three states and allows subsequent clicks', async () => {
  const log: CheckboxState[] = [];
  let cancel = 'click';
  for (const initial of [false, true, 'indeterminate'] as const) {
    cancel = 'click';
    await render(
      <Checkbox
        key={String(initial)}
        defaultChecked={initial}
        onClick={(e) => {
          if (cancel === 'click') e.preventDefault();
        }}
        onChange={(e) => {
          if (cancel === 'change') e.preventDefault();
        }}
        onCheckedChange={(v) => log.push(v)}
      />,
    );
    const input = host.querySelector('input');
    assert.ok(input);
    await act(async () => input.click());
    expectState(input, initial);
    cancel = 'change';
    await act(async () => input.click());
    expectState(input, initial);
    cancel = '';
    await act(async () => input.click());
    expectState(input, initial !== true);
  }
  assert.deepEqual(log, [true, false, true]);
});

function ControlledForm() {
  const [checked, setChecked] = useState<CheckboxState>('indeterminate');
  return (
    <form onReset={() => setChecked('indeterminate')}>
      <Checkbox
        checked={checked}
        onCheckedChange={setChecked}
        name="agree"
        onChange={(event) => {
          if (checked === true) {
            event.preventDefault();
            setChecked('indeterminate');
          }
        }}
      />
    </form>
  );
}

test('canceled changes and resets preserve the newest controlled commit', async () => {
  await render(<ControlledForm />);
  const input = host.querySelector('input');
  const form = host.querySelector('form');
  assert.ok(input && form);
  await act(async () => input.click());
  expectState(input, true);
  await act(async () => input.click());
  expectState(input, 'indeterminate');
  await act(async () => input.click());
  expectState(input, true);
  await act(async () => form.reset());
  expectState(input, 'indeterminate');
  assert.equal(new window.FormData(form).has('agree'), false);
});

function Actions({ disabled, log }: { disabled: boolean; log: CheckboxState[] }) {
  const checkbox = useCheckbox({
    defaultChecked: 'indeterminate',
    disabled,
    onCheckedChange: (v) => log.push(v),
  });
  return (
    <button
      type="button"
      onClick={() => {
        checkbox.toggle();
        checkbox.check();
        checkbox.toggle();
        checkbox.uncheck();
        checkbox.setIndeterminate();
        checkbox.setIndeterminate();
        checkbox.check();
        checkbox.reset();
      }}
    >
      {String(checkbox.checked)}
    </button>
  );
}

test('hook actions read the latest state, skip duplicates and disabled requests, and reset silently', async () => {
  const log: CheckboxState[] = [];
  await render(<Actions disabled={false} log={log} />);
  const button = host.querySelector('button');
  assert.ok(button);
  await act(async () => button.click());
  assert.deepEqual(log, [true, false, 'indeterminate', true]);
  assert.equal(button.textContent, 'indeterminate');
  await render(<Actions disabled log={log} />);
  await act(async () => button.click());
  assert.deepEqual(log, [true, false, 'indeterminate', true]);
});

test('SSR exposes the mixed marker and hydration reuses native inputs and restores indeterminate', async () => {
  const server = Bun.spawnSync([process.execPath, `${import.meta.dir}/fixtures/ssr-checkbox.tsx`]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const [all, copy, mail, sms] = host.querySelectorAll('input');
  const form = host.querySelector('form');
  assert.ok(all && copy && mail && sms && form);
  assert.equal(all.indeterminate, false);
  assert.equal(all.hasAttribute('indeterminate'), false);
  assert.ok(all.hasAttribute('data-indeterminate') && copy.hasAttribute('data-indeterminate'));
  assert.equal(all.hasAttribute('checked'), false);
  assert.equal(all.hasAttribute('data-ui-motion'), false);
  assert.equal(copy.dataset.uiMotion, 'colors');
  assert.equal(mail.dataset.uiMotion, 'none');
  assert.equal(sms.dataset.uiMotion, 'custom');
  assert.deepEqual([...new window.FormData(form)], [['mail', 'on']]);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerCheckbox />, { onRecoverableError: (e) => errors.push(e) });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.ok([all, copy, mail, sms].every((input) => host.contains(input)));
    expectState(all, 'indeterminate');
    expectState(copy, 'indeterminate');
    expectState(mail, true);
    expectState(sms, false);
    await act(async () => copy.click());
    expectState(copy, 'indeterminate');
    await act(async () => all.click());
    expectState(all, true);
    await act(async () => form.reset());
    expectState(all, 'indeterminate');
  } finally {
    warnings.mockRestore();
  }
});
