import './dom';
import { afterEach, beforeEach, test } from 'bun:test';
import assert from 'node:assert/strict';
import { Switch, useSwitch } from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

let el: HTMLDivElement;
let root: Root;

beforeEach(() => {
  el = document.createElement('div');
  document.body.append(el);
  root = createRoot(el);
});

afterEach(async () => {
  await act(async () => root.unmount());
  el.remove();
});

async function render(node: ReactNode) {
  await act(async () => root.render(<StrictMode>{node}</StrictMode>));
}

test('label, ref and native checked state follow uncontrolled changes only once', async () => {
  const ref = createRef<HTMLInputElement>();
  const events: string[] = [];
  const view = (initial: boolean) => (
    <label htmlFor="mail">
      Mail
      <Switch
        id="mail"
        ref={ref}
        defaultChecked={initial}
        className="mail"
        onClick={() => events.push('click')}
        onChange={(event) => events.push(`change ${event.currentTarget.checked}`)}
        onCheckedChange={(next) => events.push(`checked ${next}`)}
      />
    </label>
  );
  await render(view(true));
  const input = ref.current;
  assert.ok(input);
  assert.equal(input, el.querySelector('[role="switch"]'));
  assert.equal(input.type, 'checkbox');
  assert.equal(input.className, 'mail');
  assert.equal(input.checked, true);
  assert.equal(input.getAttribute('data-checked'), '');
  const label = el.querySelector('label');
  assert.ok(label);
  await act(async () => label.click());
  assert.deepEqual(events, ['click', 'change false', 'checked false']);
  await render(view(false));
  await render(view(true));
  assert.equal(input.checked, false);
  assert.equal(input.hasAttribute('data-checked'), false);
  await render(null);
  assert.equal(ref.current, null);
});

test('controlled false can be refused and accepted, and reset retains the committed prop', async () => {
  const changes: boolean[] = [];
  const view = (checked: boolean) => (
    <form>
      <Switch name="mail" checked={checked} onCheckedChange={(v) => changes.push(v)} />
    </form>
  );
  await render(view(false));
  const input = el.querySelector('input');
  const form = el.querySelector('form');
  assert.ok(input && form);
  await act(async () => input.click());
  assert.equal(input.checked, false);
  assert.deepEqual(changes, [true]);
  await render(view(true));
  await act(async () => form.reset());
  assert.equal(input.checked, true);
  assert.equal(new window.FormData(form).get('mail'), 'on');
  await act(async () => input.click());
  assert.deepEqual(changes, [true, false]);
  assert.equal(input.checked, true);
});

function ControlledForm() {
  const [checked, setChecked] = useState(false);
  return (
    <form onReset={() => setChecked(true)}>
      <Switch checked={checked} onCheckedChange={setChecked} name="enabled" />
    </form>
  );
}

test('a parent can choose a new controlled value during form reset', async () => {
  await render(<ControlledForm />);
  const form = el.querySelector('form');
  const input = el.querySelector('input');
  assert.ok(form && input);
  await act(async () => form.reset());
  assert.equal(input.checked, true);
  assert.equal(new window.FormData(form).get('enabled'), 'on');
  await act(async () => input.click());
  assert.equal(input.checked, false);
});

test('native form data, required validity, disabled inputs and external form reset', async () => {
  const changes: boolean[] = [];
  let cancel = true;
  await render(
    <>
      <form
        id="prefs"
        onReset={(e) => {
          if (cancel) e.preventDefault();
        }}
      >
        <Switch name="locked" disabled defaultChecked onCheckedChange={() => assert.fail()} />
      </form>
      <Switch
        name="mail"
        form="prefs"
        required
        value="weekly"
        defaultChecked
        onCheckedChange={(v) => changes.push(v)}
      />
    </>,
  );
  const form = el.querySelector('form');
  const [locked, mail] = el.querySelectorAll('input');
  assert.ok(form && locked && mail);
  assert.equal(locked.getAttribute('data-disabled'), '');
  await act(async () => locked.click());
  assert.equal(locked.checked, true);
  assert.deepEqual([...new window.FormData(form)], [['mail', 'weekly']]);
  await act(async () => mail.click());
  assert.equal(form.checkValidity(), false);
  assert.deepEqual([...new window.FormData(form)], []);
  await act(async () => form.reset());
  assert.equal(mail.checked, false);
  cancel = false;
  await act(async () => form.reset());
  assert.equal(form.checkValidity(), true);
  assert.equal(mail.checked, true);
  assert.equal(mail.getAttribute('data-checked'), '');
  assert.deepEqual(changes, [false]);
  await act(async () => mail.click());
  assert.deepEqual(changes, [false, false]);
});

test('preventDefault in click or change cancels the request and allows the next click', async () => {
  const changes: boolean[] = [];
  let cancel = 'click';
  await render(
    <Switch
      onClick={(e) => {
        if (cancel === 'click') e.preventDefault();
      }}
      onChange={(e) => {
        if (cancel === 'change') e.preventDefault();
      }}
      onCheckedChange={(v) => changes.push(v)}
    />,
  );
  const input = el.querySelector('input');
  assert.ok(input);
  await act(async () => input.click());
  assert.equal(input.checked, false);
  cancel = 'change';
  await act(async () => input.click());
  assert.equal(input.checked, false);
  assert.deepEqual(changes, []);
  cancel = '';
  await act(async () => input.click());
  assert.deepEqual(changes, [true]);
  assert.equal(input.checked, true);
});

function CanceledChange() {
  const [checked, setChecked] = useState(false);
  return (
    <Switch
      checked={checked}
      onChange={(event) => {
        event.preventDefault();
        setChecked(true);
      }}
      onCheckedChange={() => assert.fail('canceled request')}
    />
  );
}

test('a canceled event cannot overwrite a newer controlled commit', async () => {
  await render(<CanceledChange />);
  const input = el.querySelector('input');
  assert.ok(input);
  await act(async () => input.click());
  assert.equal(input.hasAttribute('data-checked'), true);
  assert.equal(input.checked, true);
});

function Actions({ disabled, record }: { disabled: boolean; record: (v: boolean) => void }) {
  const s = useSwitch({ disabled, onCheckedChange: record });
  return (
    <button
      type="button"
      onClick={() => {
        s.toggle();
        s.toggle();
        s.uncheck();
        s.check();
        s.check();
        s.reset();
      }}
    >
      {String(s.checked)}
    </button>
  );
}

test('hook actions read the latest value, skip equal requests and respect disabled', async () => {
  const changes: boolean[] = [];
  const record = (v: boolean) => changes.push(v);
  await render(<Actions disabled={false} record={record} />);
  const button = el.querySelector('button');
  assert.ok(button);
  await act(async () => button.click());
  assert.deepEqual(changes, [true, false, true]);
  assert.equal(el.textContent, 'false');
  await render(<Actions disabled record={record} />);
  await act(async () => button.click());
  assert.deepEqual(changes, [true, false, true]);
});

test('SSR outputs a native switch and no interactive state props leak', () => {
  const html = renderToString(<Switch aria-label="Mail" defaultChecked disabled />);
  assert.match(html, /role="switch"/);
  assert.match(html, /type="checkbox"/);
  assert.match(html, / checked=""/);
  assert.match(html, /data-checked=""/);
  assert.match(html, /data-disabled=""/);
  assert.doesNotMatch(html, /defaultChecked|aria-pressed|aria-checked/);
});

test('switch mode cannot change while mounted', async () => {
  await render(<Switch checked={false} onCheckedChange={() => {}} />);
  await assert.rejects(render(<Switch />), /cannot switch/);
});

test('an uncontrolled switch cannot become controlled while mounted', async () => {
  await render(<Switch />);
  await assert.rejects(render(<Switch checked onCheckedChange={() => {}} />), /cannot switch/);
});
