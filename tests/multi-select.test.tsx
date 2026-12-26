import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  MultiSelect,
  MultiSelectContent,
  MultiSelectTrigger,
  Portal,
  useMultiSelect,
} from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

import { ServerMultiSelect } from './fixtures/ssr-multi-select';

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

async function key(key: string, options: KeyboardEventInit = {}) {
  const event = new window.KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...options,
  });
  await act(async () => {
    document.activeElement?.dispatchEvent(event);
  });
  return event.defaultPrevented;
}

// Native edits do not call React's tracked property setter.
function write(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
  assert.ok(setter);
  setter.call(input, value);
}

async function edit(input: HTMLInputElement, value: string, isComposing = false) {
  await act(async () => {
    write(input, value);
    input.dispatchEvent(
      new window.InputEvent('input', { bubbles: true, isComposing, cancelable: true }),
    );
  });
}

async function composition(
  input: HTMLInputElement,
  type: 'compositionstart' | 'compositionend',
  value?: string,
) {
  await act(async () => {
    if (value !== undefined) write(input, value);
    input.dispatchEvent(new window.CompositionEvent(type, { bubbles: true, cancelable: true }));
  });
}

function trigger() {
  const el = host.querySelector<HTMLButtonElement>('button[aria-haspopup]');
  assert.ok(el);
  return el;
}
function panel() {
  const id = trigger().getAttribute('aria-controls');
  const el = id && document.getElementById(id);
  assert.ok(el);
  return el;
}
function search() {
  const el = panel().querySelector<HTMLInputElement>('input[type=text]');
  assert.ok(el);
  return el;
}
function option(value: string) {
  const el = panel().querySelector<HTMLInputElement>(`input[type=checkbox][value="${value}"]`);
  assert.ok(el);
  return el;
}
function action(name: string) {
  const el = Array.from(panel().querySelectorAll('button')).find(
    (node) => node.textContent === name,
  );
  assert.ok(el);
  return el;
}
function submitted() {
  const form = host.querySelector('form');
  assert.ok(form);
  return new window.FormData(form).getAll('tags');
}

test('filtering preserves hidden choices, commits immediately and never duplicates form fields', async () => {
  const changes: string[][] = [];
  const ref = createRef<HTMLButtonElement>();
  await render(
    <form>
      <MultiSelect
        ref={ref}
        name="tags"
        aria-label="Tags"
        items={items}
        defaultValue={['c']}
        onValueChange={(v) => changes.push(v)}
      />
    </form>,
  );
  assert.equal(ref.current, trigger());
  assert.equal(trigger().type, 'button');
  assert.equal(trigger().dataset.uiMotion, undefined);
  assert.equal(trigger().textContent, 'Gamma');
  assert.ok(panel().hidden);
  await act(async () => trigger().click());
  assert.equal(document.activeElement, search());
  assert.equal(trigger().getAttribute('aria-expanded'), 'true');
  assert.equal(panel().getAttribute('role'), 'dialog');
  assert.equal(panel().getAttribute('aria-label'), 'Tags');
  await edit(search(), ' ALp ');
  assert.equal(panel().querySelectorAll('label').length, 1);
  assert.deepEqual(submitted(), ['c']);
  assert.equal(await key('Enter'), true);
  const label = panel().querySelector('label');
  assert.ok(label && label.control === option('a'));
  await act(async () => label.click());
  assert.deepEqual(submitted(), ['a', 'c']);
  assert.deepEqual(changes, [['a', 'c']]);
  assert.equal(trigger().textContent, 'Alpha、Gamma');
  assert.ok(!panel().hidden);
  await edit(search(), 'zz');
  assert.equal(panel().querySelector('[role=status]')?.textContent, '无匹配选项');
  assert.equal(await key('Escape'), true);
  assert.ok(panel().hidden);
  assert.equal(document.activeElement, trigger());
  await act(async () => trigger().click());
  assert.equal(search().value, '');
  assert.ok(option('a').checked && option('c').checked);
  await act(async () => option('a').click());
  await act(async () => action('完成').click());
  assert.deepEqual(changes, [['a', 'c'], ['c']]);
  assert.equal(document.activeElement, trigger());
});

test('IME draft and Escape belong to the input method until composition ends', async () => {
  await render(
    <MultiSelect
      items={[
        { value: 'sh', label: '上海' },
        { value: 'hz', label: '杭州' },
      ]}
      aria-label="城市"
      defaultOpen
    />,
  );
  const input = search();
  await composition(input, 'compositionstart');
  await edit(input, 'zhou', true);
  assert.equal(input.value, 'zhou');
  assert.equal(panel().querySelectorAll('label').length, 2);
  assert.equal(await key('Enter', { isComposing: true }), false);
  assert.equal(await key('Escape'), false);
  assert.ok(!panel().hidden);
  await composition(input, 'compositionend', '州');
  assert.equal(panel().querySelectorAll('label').length, 1);
  assert.equal(panel().querySelector('label')?.textContent, '杭州');
  await act(async () => option('hz').click());
  assert.equal(trigger().textContent, '杭州');
});

test('a parent can decline value and visibility changes separately without losing the filter', async () => {
  const log: (boolean | string[])[] = [];
  const view = (open: boolean, value: string[]) => (
    <MultiSelect
      items={items}
      aria-label="Tags"
      open={open}
      onOpenChange={(v) => log.push(v)}
      value={value}
      onValueChange={(v) => log.push(v)}
    />
  );
  await render(view(false, []));
  await act(async () => trigger().click());
  assert.ok(panel().hidden);
  await render(view(true, []));
  await edit(search(), 'Gam');
  await act(async () => option('c').click());
  assert.equal(option('c').checked, false);
  assert.equal(trigger().textContent, '请选择');
  await render(view(true, ['c']));
  await key('Escape');
  assert.deepEqual(log, [true, ['c'], false]);
  assert.equal(search().value, 'Gam');
  assert.ok(!panel().hidden);
  await render(view(false, ['c']));
  assert.equal(search().value, '');
  assert.equal(trigger().textContent, 'Gamma');
});

test('clear skips locked options, form reset honors cancellation and disables submission', async () => {
  const changes: string[][] = [];
  const view = (disabled = false) => (
    <>
      <form id="owner" />
      <MultiSelect
        form="owner"
        name="tags"
        items={items}
        aria-label="Tags"
        defaultValue={['a', 'b', 'c']}
        disabled={disabled}
        onValueChange={(v) => changes.push(v)}
      />
    </>
  );
  await render(view());
  const form = host.querySelector('form');
  assert.ok(form);
  assert.deepEqual(submitted(), ['a', 'c']);
  await act(async () => trigger().click());
  assert.equal(option('b').disabled, true);
  await act(async () => option('b').click());
  await edit(search(), 'gam');
  action('清空选择').focus();
  await act(async () => action('清空选择').click());
  assert.equal(document.activeElement, search());
  assert.deepEqual(changes, [['b']]);
  assert.equal(trigger().textContent, 'Beta');
  assert.deepEqual(submitted(), []);
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  await act(async () => form.reset());
  assert.deepEqual(submitted(), []);
  await act(async () => form.reset());
  assert.deepEqual(submitted(), ['a', 'c']);
  assert.equal(changes.length, 1);
  assert.ok(panel().hidden);
  await act(async () => trigger().click());
  await render(view(true));
  assert.ok(trigger().disabled && panel().hidden);
  assert.deepEqual(submitted(), []);
  await render(view());
  assert.ok(panel().hidden);
});

function Parts({ target, cancel }: { target: Element | null; cancel: boolean }) {
  const multiSelect = useMultiSelect({
    items: [
      { value: 'a', label: '林悦', alias: 'lin' },
      { value: 'b', label: '王宁', alias: 'wang' },
    ],
    name: 'tags',
    filter: (item, term) => item.alias.startsWith(term),
  });
  return (
    <form>
      <MultiSelectTrigger
        multiSelect={multiSelect}
        aria-label="People"
        onClick={(e) => {
          if (cancel) e.preventDefault();
        }}
      />
      <Portal container={target}>
        <MultiSelectContent multiSelect={multiSelect} aria-label="People" />
      </Portal>
      <button type="button" id="outside">
        Outside
      </button>
    </form>
  );
}

test('parts support delayed Portal targets, canceled clicks, custom filters and outside focus', async () => {
  const target = document.createElement('div');
  document.body.append(target);
  try {
    await render(<Parts target={null} cancel />);
    await act(async () => trigger().click());
    assert.equal(trigger().getAttribute('aria-expanded'), 'false');
    await render(<Parts target={null} cancel={false} />);
    await act(async () => trigger().click());
    await render(<Parts target={target} cancel={false} />);
    assert.equal(panel().parentNode, target);
    assert.equal(document.activeElement, search());
    await edit(search(), ' lin ');
    assert.equal(panel().querySelectorAll('label').length, 1);
    await act(async () => option('a').click());
    assert.deepEqual(submitted(), ['a']);
    const outside = document.getElementById('outside');
    assert.ok(outside);
    await act(async () => outside.focus());
    assert.equal(document.activeElement, outside);
    assert.ok(panel().hidden);
    await render(null);
    assert.equal(target.childElementCount, 0);
  } finally {
    target.remove();
  }
});

test('only removal from the full collection prunes local selection', async () => {
  const view = (current: typeof items) => (
    <MultiSelect items={current} aria-label="Tags" defaultValue={['a', 'c']} />
  );
  await render(view(items));
  await render(view(items.slice(1)));
  await render(view(items));
  assert.equal(trigger().textContent, 'Gamma');
  await render(view([]));
  assert.equal(trigger().textContent, '请选择');
  assert.throws(() => renderToString(view([...items, ...items])), /Duplicate/);
});

function Actions({ log }: { log: string[][] }) {
  const { group, value } = useMultiSelect({ items, onValueChange: (v) => log.push(v) });
  return (
    <button
      type="button"
      onClick={() => {
        group.toggle('a');
        group.toggle('b');
        group.selectAll();
        group.toggle('a');
      }}
    >
      {value.join(',')}
    </button>
  );
}

test('hook-only selection reads the latest local state and skips disabled values', async () => {
  const log: string[][] = [];
  await render(<Actions log={log} />);
  await act(async () => host.querySelector('button')?.click());
  assert.deepEqual(log, [['a'], ['a', 'c'], ['c']]);
  assert.equal(host.textContent, 'c');
});

test('SSR keeps named fields by the trigger, hydration reuses nodes and mounts interactive Portal content', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-multi-select.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const [inline, tags] = host.querySelectorAll<HTMLButtonElement>('button[aria-haspopup]');
  const firstPanel = panel();
  assert.ok(inline && tags && firstPanel.hidden);
  assert.equal(inline.textContent, 'Alpha、Beta');
  assert.equal(inline.dataset.uiMotion, 'colors');
  assert.equal(firstPanel.dataset.uiMotion, 'panel-enter');
  const id = tags.getAttribute('aria-controls');
  assert.ok(id && !document.getElementById(id));
  assert.deepEqual(submitted(), ['a']);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerMultiSelect />, {
        onRecoverableError: (e) => errors.push(e),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.ok(host.contains(inline) && host.contains(tags) && host.contains(firstPanel));
    const portal = document.getElementById(id);
    assert.ok(portal && !portal.hidden);
    assert.equal(portal.dataset.uiMotion, 'none');
    assert.equal(portal.parentNode, document.body);
    assert.equal(document.activeElement, portal.querySelector('input'));
    await act(async () => portal.querySelector<HTMLInputElement>('input[value=b]')?.click());
    assert.deepEqual(submitted(), ['a', 'b']);
    await key('Escape');
    assert.equal(document.activeElement, tags);
  } finally {
    warnings.mockRestore();
  }
});
