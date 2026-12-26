import './dom';
import { afterEach, beforeEach, test } from 'bun:test';
import assert from 'node:assert/strict';
import { Toggle, useToggle } from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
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

test('uncontrolled state survives new defaults and updates aria and data attributes', async () => {
  await render(<Toggle defaultPressed>Pin</Toggle>);
  const button = el.querySelector('button');
  assert.ok(button);
  assert.equal(button.getAttribute('aria-pressed'), 'true');
  assert.equal(button.getAttribute('data-pressed'), '');
  assert.equal(button.hasAttribute('data-disabled'), false);
  await render(<Toggle defaultPressed={false}>Pin</Toggle>);
  assert.equal(button.getAttribute('aria-pressed'), 'true');
  await act(async () => button.click());
  assert.equal(button.getAttribute('aria-pressed'), 'false');
  assert.equal(button.hasAttribute('data-pressed'), false);
  assert.equal(button.textContent, 'Pin');
});

function DirectClick({ onChange }: { onChange: (next: boolean) => void }) {
  const { attributes, toggle } = useToggle({ onPressedChange: onChange });
  return (
    <button {...attributes} onClick={toggle}>
      Pin
    </button>
  );
}

test('toggle bound directly to onClick ignores the event and emits booleans', async () => {
  const changes: boolean[] = [];
  await render(<DirectClick onChange={(next) => changes.push(next)} />);
  const button = el.querySelector('button');
  assert.ok(button);
  await act(async () => button.click());
  assert.equal(button.getAttribute('aria-pressed'), 'true');
  await act(async () => button.click());
  assert.equal(button.getAttribute('aria-pressed'), 'false');
  assert.deepEqual(changes, [true, false]);
});

function Custom({ onChange }: { onChange: (next: boolean) => void }) {
  const { pressed, toggle, activate, deactivate } = useToggle({
    onPressedChange: onChange,
  });
  return (
    <button
      type="button"
      onClick={() => {
        toggle();
        toggle();
        deactivate();
        activate();
        activate();
        deactivate();
      }}
    >
      {String(pressed)}
    </button>
  );
}

test('custom JSX can omit attributes and act twice before a render', async () => {
  const changes: boolean[] = [];
  await render(<Custom onChange={(next) => changes.push(next)} />);
  const button = el.querySelector('button');
  assert.ok(button);
  await act(async () => button.click());
  assert.deepEqual(changes, [true, false, true, false]);
  assert.equal(el.textContent, 'false');
});

function Controlled({
  pressed,
  onChange,
}: {
  pressed: boolean;
  onChange: (next: boolean) => void;
}) {
  const state = useToggle({ pressed, onPressedChange: onChange });
  return (
    <button
      {...state.attributes}
      onClick={() => {
        state.toggle();
        state.toggle();
        state.activate();
        state.deactivate();
      }}
    >
      Pin
    </button>
  );
}

test('controlled requests always use the committed prop, including false', async () => {
  const changes: boolean[] = [];
  await render(<Controlled onChange={(next) => changes.push(next)} pressed={false} />);
  const button = el.querySelector('button');
  assert.ok(button);
  await act(async () => button.click());
  assert.deepEqual(changes, [true, true, true]);
  assert.equal(button.getAttribute('aria-pressed'), 'false');
  await render(<Controlled onChange={(next) => changes.push(next)} pressed />);
  assert.equal(button.getAttribute('aria-pressed'), 'true');
  assert.equal(changes.length, 3);
  await act(async () => button.click());
  assert.deepEqual(changes.slice(3), [false, false, false]);
});

function DisabledActions({ fail }: { fail: () => never }) {
  const state = useToggle({ disabled: true, onPressedChange: fail });
  return (
    <button
      type="button"
      onClick={() => {
        state.activate();
        state.toggle();
        state.deactivate();
      }}
    >
      {String(state.pressed)}
    </button>
  );
}

test('disabled blocks all actions and native clicks', async () => {
  const fail = () => assert.fail('unexpected change');
  await render(
    <>
      <Toggle disabled onClick={fail} onPressedChange={fail} />
      <DisabledActions fail={fail} />
    </>,
  );
  const [disabled, custom] = el.querySelectorAll('button');
  assert.ok(disabled && custom);
  assert.equal(disabled.disabled, true);
  assert.equal(disabled.getAttribute('data-disabled'), '');
  await act(async () => {
    disabled.click();
    custom.click();
  });
  assert.equal(el.textContent, 'false');
});

test('native props, ref, event order, preventDefault and explicit form submission', async () => {
  const events: string[] = [];
  const ref = createRef<HTMLButtonElement>();
  let prevent = true;
  const form = (type: 'submit' | undefined) => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        events.push('submit');
      }}
    >
      <Toggle
        ref={ref}
        className="action"
        type={type}
        name="pin"
        onClick={(e) => {
          events.push('click');
          if (prevent) e.preventDefault();
        }}
        onPressedChange={(next) => events.push(String(next))}
      >
        Pin
      </Toggle>
    </form>
  );
  await render(form(undefined));
  const button = ref.current;
  assert.ok(button);
  assert.equal(button, el.querySelector('button'));
  assert.equal(button.className, 'action');
  assert.equal(button.name, 'pin');
  assert.equal(button.type, 'button');
  await act(async () => button.click());
  assert.deepEqual(events, ['click']);
  assert.equal(button.getAttribute('aria-pressed'), 'false');
  prevent = false;
  await act(async () => button.click());
  assert.deepEqual(events, ['click', 'click', 'true']);
  await render(form('submit'));
  await act(async () => button.click());
  assert.deepEqual(events.slice(3), ['click', 'false', 'submit']);
});

function DefaultToggle() {
  const { attributes, pressed, disabled } = useToggle();
  assert.equal(pressed, false);
  assert.equal(disabled, false);
  assert.deepEqual(attributes, {
    type: 'button',
    disabled: false,
    'aria-pressed': false,
    'data-disabled': undefined,
    'data-pressed': undefined,
  });
  return null;
}

test('default hook emits only semantic attributes and SSR preserves state', async () => {
  await render(<DefaultToggle />);
  const spoofed = { 'aria-pressed': false, 'data-disabled': '' };
  const html = renderToString(<Toggle {...spoofed} defaultPressed />);
  assert.match(html, /aria-pressed="true"/);
  assert.doesNotMatch(html, /data-disabled/);
});

test('switching from controlled to uncontrolled throws', async () => {
  await render(<Toggle pressed={false} onPressedChange={() => {}} />);
  await assert.rejects(render(<Toggle />), /cannot switch/);
});

test('switching from uncontrolled to controlled throws', async () => {
  await render(<Toggle />);
  await assert.rejects(
    render(<Toggle pressed={false} onPressedChange={() => {}} />),
    /cannot switch/,
  );
});
