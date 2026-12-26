import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { RadioGroup, RadioGroupItem, RadioGroupRoot, useRadioGroup } from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { RadioGroup as StyledGroup } from '../registry/ui/radio-group';
import { ServerRadioGroup } from './fixtures/ssr-radio-group';

const items = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta', disabled: true },
  { value: 'c', label: 'Gamma' },
];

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

async function key(input: HTMLInputElement, key: string, modifiers?: KeyboardEventInit) {
  const event = new window.KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...modifiers,
  });
  await act(async () => {
    input.dispatchEvent(event);
  });
  return event.defaultPrevented;
}

test('uncontrolled radios use labels, submit one value and reset to the initial default', async () => {
  const changes: string[] = [];
  const view = (defaultValue: string, disabled = false) => (
    <form>
      <RadioGroup
        items={items}
        name="channel"
        legend="Channel"
        defaultValue={defaultValue}
        disabled={disabled}
        onValueChange={(next) => changes.push(next)}
      />
    </form>
  );
  await render(view('a'));
  const form = host.querySelector('form');
  const [a, b, c] = host.querySelectorAll('input');
  assert.ok(a && b && c && form);
  const submitted = () => new window.FormData(form).getAll('channel');
  assert.equal(a.type, 'radio');
  assert.equal(a.dataset.uiMotion, undefined);
  assert.equal(host.querySelector('legend')?.textContent, 'Channel');
  assert.ok(a.checked && b.disabled && !c.checked);
  assert.deepEqual(submitted(), ['a']);
  await act(async () => b.click());
  await act(async () => c.labels?.[0]?.click());
  await act(async () => c.click());
  assert.ok(!a.checked && c.checked && c.hasAttribute('data-checked'));
  assert.deepEqual(submitted(), ['c']);
  await render(view('c', true));
  assert.deepEqual(submitted(), []);
  assert.ok(a.disabled && b.disabled && c.disabled && c.tabIndex === -1);
  await act(async () => a.click());
  assert.equal(await key(c, 'ArrowUp'), false);
  await render(view('c'));
  assert.ok(c.checked);
  await act(async () => {
    form.reset();
    assert.deepEqual(submitted(), ['a']);
  });
  assert.ok(a.checked && !c.checked);
  assert.deepEqual(submitted(), ['a']);
  assert.deepEqual(changes, ['c']);
});

test('one tab stop, cyclic arrows, Home and End skip disabled radios and select once', async () => {
  const changes: string[] = [];
  await render(
    <form>
      <RadioGroup
        name="channel"
        required
        items={[...items, { value: 'd', label: 'Delta' }]}
        legend="Channel"
        onValueChange={(v) => changes.push(v)}
      />
    </form>,
  );
  const form = host.querySelector('form');
  const [a, b, c, d] = host.querySelectorAll('input');
  assert.ok(a && b && c && d && form);
  assert.equal(form.checkValidity(), false);
  assert.deepEqual([a.tabIndex, b.tabIndex, c.tabIndex, d.tabIndex], [0, -1, -1, -1]);
  a.focus();
  assert.equal(await key(a, 'ArrowDown', { ctrlKey: true }), false);
  assert.equal(await key(a, 'Tab'), false);
  assert.equal(await key(a, 'ArrowRight'), true);
  assert.ok(c.checked && document.activeElement === c && c.tabIndex === 0 && a.tabIndex === -1);
  assert.equal(form.checkValidity(), true);
  await key(c, 'End');
  await key(d, 'ArrowDown');
  await key(a, 'ArrowUp');
  await key(d, 'Home');
  await key(a, 'ArrowLeft');
  d.style.direction = 'rtl';
  await key(d, 'ArrowRight');
  assert.deepEqual(changes, ['c', 'd', 'a', 'd', 'a', 'd', 'c']);
  await act(async () => form.reset());
  assert.ok(!c.checked && !form.checkValidity());
});

test('controlled requests may be declined, and reset preserves the latest prop', async () => {
  const changes: string[] = [];
  const view = (value: string | null) => (
    <form>
      <RadioGroup
        name="channel"
        legend="Channel"
        items={items}
        value={value}
        onValueChange={(v) => changes.push(v)}
      />
    </form>
  );
  await render(view('a'));
  const form = host.querySelector('form');
  const [a, , c] = host.querySelectorAll('input');
  assert.ok(a && c && form);
  a.focus();
  await key(a, 'ArrowDown');
  assert.ok(document.activeElement === c && !c.checked && a.checked);
  assert.deepEqual(new window.FormData(form).getAll('channel'), ['a']);
  await act(async () => c.click());
  assert.deepEqual(changes, ['c', 'c']);
  await render(view('c'));
  await act(async () => form.reset());
  assert.ok(c.checked && !a.checked);
  await render(view(null));
  await act(async () => form.reset());
  assert.ok(!a.checked && !c.checked);
  assert.deepEqual(changes, ['c', 'c']);
});

test('an external form can cancel reset and its disabled items cannot submit', async () => {
  let cancel = true;
  await render(
    <>
      <form
        id="external"
        onReset={(e) => {
          if (cancel) e.preventDefault();
        }}
      />
      <RadioGroup items={items} legend="Channel" form="external" name="channel" defaultValue="b" />
    </>,
  );
  const form = host.querySelector('form');
  const [a, b, c] = host.querySelectorAll('input');
  assert.ok(form && a && b && c && !b.checked);
  await act(async () => c.click());
  await act(async () => form.reset());
  assert.deepEqual(new window.FormData(form).getAll('channel'), ['c']);
  cancel = false;
  await act(async () => form.reset());
  assert.deepEqual(new window.FormData(form).getAll('channel'), []);
  assert.equal(a.tabIndex, 0);
});

test('unnamed groups have independent selection and validation without synthetic form entries', async () => {
  await render(
    <form>
      <RadioGroup items={items} legend="First" required />
      <RadioGroup items={items} legend="Second" defaultValue="a" />
    </form>,
  );
  const form = host.querySelector('form');
  const [a, , c, other] = host.querySelectorAll('input');
  assert.ok(form && a && c && other && !form.checkValidity());
  await act(async () => a.click());
  await act(async () => c.click());
  assert.ok(!a.checked && c.checked && other.checked && form.checkValidity());
  assert.deepEqual(Array.from(new window.FormData(form)), []);
});

test('replacing items prunes a removed selection and recovers focus without selecting a fallback', async () => {
  const view = (options: typeof items) => (
    <RadioGroup items={options} defaultValue="c" name="channel" legend="Channel" />
  );
  await render(view(items));
  const [a, , c] = host.querySelectorAll('input');
  assert.ok(a && c);
  c.focus();
  await render(view(items.slice(0, 2)));
  assert.ok(document.activeElement === a && !a.checked && a.tabIndex === 0);
  await render(view(items));
  assert.equal(host.querySelector('input:checked'), null);
  await render(view(items.map((item) => ({ ...item, disabled: true }))));
  assert.equal(host.querySelector('input[tabindex="0"]'), null);
  assert.throws(() => renderToString(view([...items, ...items])), /Duplicate radio value/);
});

function Parts({
  fieldset,
  input,
  changes,
  cancel,
}: {
  fieldset: React.RefObject<HTMLFieldSetElement | null>;
  input: React.RefObject<HTMLInputElement | null>;
  changes: string[];
  cancel: { current: string };
}) {
  const group = useRadioGroup({
    items,
    name: 'channel',
    defaultValue: 'a',
    onValueChange: (next) => changes.push(next),
  });
  return (
    <RadioGroupRoot group={group} legend="Channel" ref={fieldset}>
      <RadioGroupItem
        group={group}
        value="a"
        ref={input}
        onKeyDown={(event) => {
          if (cancel.current === 'key') event.preventDefault();
        }}
      />
      <RadioGroupItem
        group={group}
        value="c"
        onClick={(event) => {
          if (cancel.current === 'click') event.preventDefault();
        }}
        onChange={(event) => {
          if (cancel.current === 'change') event.preventDefault();
        }}
      />
    </RadioGroupRoot>
  );
}

test('explicit parts forward refs and respect cancelable keyboard, click and change events', async () => {
  const fieldset = createRef<HTMLFieldSetElement>();
  const input = createRef<HTMLInputElement>();
  const changes: string[] = [];
  const cancel = { current: 'key' };
  await render(<Parts fieldset={fieldset} input={input} changes={changes} cancel={cancel} />);
  const a = input.current;
  const c = fieldset.current?.querySelector<HTMLInputElement>('input[value="c"]');
  assert.ok(a && c);
  a.focus();
  await key(a, 'ArrowDown');
  assert.ok(document.activeElement === a && a.checked);
  cancel.current = 'click';
  await act(async () => c.click());
  assert.ok(a.checked && !c.checked);
  cancel.current = 'change';
  await key(a, 'ArrowDown');
  assert.ok(a.checked && !c.checked);
  assert.deepEqual(changes, []);
  cancel.current = '';
  await act(async () => c.click());
  assert.ok(!a.checked && c.checked);
  assert.deepEqual(changes, ['c']);
});

function Actions({ changes }: { changes: string[] }) {
  const group = useRadioGroup({ items, onValueChange: (v) => changes.push(v) });
  return (
    <button
      type="button"
      onClick={() => {
        for (const value of ['b', 'unknown', 'a', 'a', 'c']) group.select(value);
      }}
    >
      {group.value}
    </button>
  );
}

test('hook actions read the latest local value and ignore disabled, missing and repeated options', async () => {
  const changes: string[] = [];
  await render(<Actions changes={changes} />);
  await act(async () => host.querySelector('button')?.click());
  assert.deepEqual(changes, ['a', 'c']);
  assert.equal(host.textContent, 'c');
});

test('SSR and hydration preserve native controls, labels, submission and keyboard navigation', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-radio-group.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const [a, c] = host.querySelectorAll('input');
  const form = host.querySelector('form');
  assert.ok(a && c && form);
  assert.ok(c.checked && c.tabIndex === 0 && !a.checked && a.tabIndex === -1);
  assert.equal(c.dataset.uiMotion, 'colors');
  assert.equal(a.labels?.[0]?.htmlFor, a.id);
  assert.deepEqual(new window.FormData(form).getAll('channel'), ['c']);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerRadioGroup />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.ok(host.contains(a) && host.contains(c));
    c.focus();
    await key(c, 'ArrowLeft');
    assert.deepEqual(new window.FormData(form).getAll('channel'), ['a']);
    await act(async () => form.reset());
    assert.ok(!a.checked && c.checked);
  } finally {
    warnings.mockRestore();
  }
  for (const motion of ['none', 'custom']) {
    await render(
      <StyledGroup items={items} legend="Channel" inputProps={{ 'data-ui-motion': motion }} />,
    );
    assert.equal(host.querySelector('input')?.dataset.uiMotion, motion);
  }
});
