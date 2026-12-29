import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  Portal,
  Select,
  SelectContent,
  SelectOption,
  SelectTrigger,
  useSelect,
} from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { Select as StyledSelect } from '../registry/ui/select';
import { ServerSelect } from './fixtures/ssr-select';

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

test('keyboard browsing skips disabled options, preserves DOM focus and commits only on confirmation', async () => {
  const log: (boolean | string)[] = [];
  const ref = createRef<HTMLButtonElement>();
  await render(
    <Select
      ref={ref}
      aria-label="Choice"
      items={items}
      defaultValue="a"
      onValueChange={(v) => log.push(v)}
      onOpenChange={(v) => log.push(v)}
    />,
  );
  const trigger = ref.current;
  const panel = host.querySelector<HTMLElement>('[role=listbox]');
  assert.ok(trigger && panel?.hidden);
  const [a, b, c] = panel.querySelectorAll<HTMLButtonElement>('[role=option]');
  assert.ok(a && b?.disabled && c);
  assert.equal(trigger.type, 'button');
  assert.equal(trigger.getAttribute('role'), 'combobox');
  assert.equal(trigger.getAttribute('aria-controls'), panel.id);
  assert.equal(panel.getAttribute('aria-labelledby'), trigger.id);
  assert.equal(panel.hasAttribute('data-ui-motion'), false);
  await act(async () => trigger.focus());
  assert.equal(await key('ArrowDown', { ctrlKey: true }), false);
  assert.ok(panel.hidden);
  for (const [code, target] of [
    ['ArrowDown', a],
    ['ArrowDown', c],
    ['ArrowDown', a],
    ['ArrowUp', c],
    ['Home', a],
    ['End', c],
  ] as const) {
    assert.equal(await key(code), true);
    assert.equal(document.activeElement, trigger);
    assert.equal(trigger.getAttribute('aria-activedescendant'), target.id);
    assert.ok(target.hasAttribute('data-active'));
    assert.equal(a.getAttribute('aria-selected'), 'true');
    assert.equal(trigger.textContent, 'Alpha');
  }
  await act(async () => b.click());
  assert.deepEqual(log, [true]);
  assert.equal(await key('Escape'), true);
  assert.ok(panel.hidden);
  assert.equal(trigger.hasAttribute('aria-activedescendant'), false);
  assert.equal(trigger.textContent, 'Alpha');
  await act(async () => trigger.click());
  assert.equal(trigger.getAttribute('aria-activedescendant'), a.id);
  await key('End');
  await key('Enter');
  assert.equal(trigger.textContent, 'Gamma');
  assert.equal(c.getAttribute('aria-selected'), 'true');
  assert.deepEqual(log, [true, false, true, 'c', false]);
  await act(async () => trigger.click());
  await key(' ');
  assert.deepEqual(log.slice(5), [true, false]);
  assert.equal(document.activeElement, trigger);
});

test('a controlled null selection can decline changes while the local menu still closes', async () => {
  const events: (string | boolean)[] = [];
  const view = (value: string | null) => (
    <Select
      aria-label="Choice"
      value={value}
      items={items}
      defaultOpen
      placeholder="Empty"
      onValueChange={(next) => events.push(next)}
      onOpenChange={(open) => events.push(open)}
    />
  );
  await render(view(null));
  const trigger = host.querySelector<HTMLButtonElement>('[role=combobox]');
  const last = host.querySelector<HTMLButtonElement>('[role=option]:last-child');
  assert.ok(trigger && last);
  await act(async () => last.click());
  assert.deepEqual(events, ['c', false]);
  assert.equal(trigger.textContent, 'Empty');
  assert.equal(trigger.getAttribute('aria-expanded'), 'false');
  await render(view('c'));
  assert.equal(trigger.textContent, 'Gamma');
  await act(async () => trigger.click());
  await act(async () => last.click());
  assert.deepEqual(events, ['c', false, true, false]);
});

test('controlled selection and visibility are independent and requests can be refused', async () => {
  const log: (string | boolean)[] = [];
  const example = (value: string | null, open: boolean) => (
    <Select
      items={items}
      aria-label="Choice"
      placeholder="Choose"
      value={value}
      open={open}
      onValueChange={(v) => log.push(v)}
      onOpenChange={(v) => log.push(v)}
    />
  );
  await render(example(null, false));
  const trigger = host.querySelector('button');
  const panel = host.querySelector<HTMLElement>('[role=listbox]');
  assert.ok(trigger && panel);
  await act(async () => trigger.click());
  assert.ok(panel.hidden);
  await render(example(null, true));
  await key('End');
  await key('Enter');
  assert.equal(trigger.textContent, 'Choose');
  assert.equal(panel.hidden, false);
  assert.deepEqual(log, [true, 'c', false]);
  await render(example('c', true));
  assert.equal(trigger.textContent, 'Gamma');
  await render(example('c', false));
  assert.ok(panel.hidden);
  assert.deepEqual(log, [true, 'c', false]);
});

test('form submission, reset cancellation, disabled fields and external form ownership', async () => {
  const changes: string[] = [];
  const example = (disabled: boolean) => (
    <>
      <form id="owner" />
      <Select
        form="owner"
        name="choice"
        aria-label="Choice"
        items={items}
        defaultValue="a"
        disabled={disabled}
        onValueChange={(v) => changes.push(v)}
      />
      <Select
        form="owner"
        name="fixed"
        aria-label="Fixed"
        items={items}
        value="c"
        onValueChange={() => {}}
      />
      <Select form="owner" name="empty" aria-label="Empty" items={items} />
    </>
  );
  await render(example(false));
  const form = host.querySelector('form');
  const trigger = host.querySelector('button');
  assert.ok(form && trigger);
  const data = () => Object.fromEntries(new window.FormData(form));
  assert.deepEqual(data(), { choice: 'a', fixed: 'c' });
  await act(async () => trigger.click());
  await key('End');
  assert.deepEqual(data(), { choice: 'a', fixed: 'c' });
  await key('Enter');
  assert.deepEqual(data(), { choice: 'c', fixed: 'c' });
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  await act(async () => form.reset());
  assert.equal(data().choice, 'c');
  await act(async () => form.reset());
  assert.deepEqual(data(), { choice: 'a', fixed: 'c' });
  assert.equal(trigger.textContent, 'Alpha');
  assert.deepEqual(changes, ['c']);
  await render(example(true));
  await act(async () => trigger.click());
  assert.equal(trigger.getAttribute('aria-expanded'), 'false');
  assert.deepEqual(data(), { fixed: 'c' });
});

test('removed selections stay cleared, empty lists remain safe and duplicate values fail', async () => {
  const example = (options: typeof items) => (
    <Select items={options} aria-label="Choice" placeholder="None" defaultValue="a" />
  );
  await render(example(items));
  const trigger = host.querySelector('button');
  assert.ok(trigger);
  await act(async () => trigger.click());
  await render(example(items.slice(1)));
  assert.equal(trigger.textContent, 'None');
  assert.equal(host.querySelector('[data-active]')?.textContent, 'Gamma');
  await render(example([]));
  assert.equal(trigger.hasAttribute('aria-activedescendant'), false);
  await key('Enter');
  await render(example(items));
  assert.equal(trigger.textContent, 'None');
  assert.throws(() => renderToString(example([...items, ...items])), /Duplicate select value/);
});

test('disabling the highlighted option moves the highlight without committing a new value', async () => {
  const example = (disabled: boolean) => (
    <Select
      aria-label="Items"
      defaultValue="a"
      items={items.map((item) => (item.value === 'c' ? { ...item, disabled } : item))}
    />
  );
  await render(example(false));
  const trigger = host.querySelector('button');
  assert.ok(trigger);
  await act(async () => trigger.click());
  await key('End');
  assert.equal(host.querySelector('[data-active]')?.textContent, 'Gamma');
  await render(example(true));
  await render(example(false));
  assert.equal(host.querySelector('[data-active]')?.textContent, 'Alpha');
  assert.equal(trigger.textContent, 'Alpha');
});

function Parts({ target, cancel }: { target: Element | null; cancel: boolean }) {
  const select = useSelect({ items });
  return (
    <>
      <SelectTrigger
        select={select}
        aria-label="Parts"
        placeholder="Choose"
        onKeyDown={(e) => {
          if (cancel) e.preventDefault();
        }}
      />
      <Portal container={target}>
        <SelectContent select={select}>
          {items.map((item) => (
            <SelectOption
              key={item.value}
              select={select}
              value={item.value}
              onClick={(e) => {
                if (cancel) e.preventDefault();
              }}
            >
              {item.label}
            </SelectOption>
          ))}
        </SelectContent>
      </Portal>
    </>
  );
}

test('parts support delayed Portal targets, repositioning, cancellation and outside dismiss', async () => {
  const target = document.createElement('div');
  const outside = document.createElement('button');
  document.body.append(target, outside);
  try {
    await render(<Parts target={null} cancel />);
    const trigger = host.querySelector('button');
    assert.ok(trigger);
    let y = 100;
    trigger.getBoundingClientRect = () => new window.DOMRect(80, y, 90, 30);
    await act(async () => trigger.focus());
    await key('ArrowDown');
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
    await act(async () => trigger.click());
    await render(<Parts target={target} cancel />);
    const panel = target.querySelector<HTMLElement>('[role=listbox]');
    const first = target.querySelector('button');
    assert.ok(panel && first && !panel.hidden);
    assert.equal(panel.style.top, '138px');
    y += 40;
    window.dispatchEvent(new window.Event('scroll'));
    assert.equal(panel.style.top, '178px');
    await act(async () => first.click());
    await key('Escape');
    assert.equal(trigger.textContent, 'Choose');
    assert.equal(panel.hidden, false);
    await render(<Parts target={target} cancel={false} />);
    await act(async () => first.click());
    assert.equal(trigger.textContent, 'Alpha');
    assert.equal(document.activeElement, trigger);
    await act(async () => trigger.click());
    await act(async () => outside.focus());
    assert.ok(panel.hidden);
    assert.equal(document.activeElement, outside);
    await act(async () => trigger.click());
    assert.equal(await key('Tab'), false);
    assert.ok(panel.hidden);
    await render(null);
    assert.equal(target.childElementCount, 0);
  } finally {
    outside.remove();
    target.remove();
  }
});

function Actions({ log }: { log: string[] }) {
  const select = useSelect({ items, onValueChange: (v) => log.push(v) });
  return (
    <button
      {...select.triggerAttributes}
      onClick={() => {
        select.choose('b');
        select.choose('missing');
        select.choose('a');
        select.choose('a');
        select.choose('c');
      }}
    >
      {select.value}
    </button>
  );
}

test('custom hook actions read the latest value and reject invalid or duplicate requests', async () => {
  const log: string[] = [];
  await render(<Actions log={log} />);
  await act(async () => host.querySelector('button')?.click());
  assert.equal(host.textContent, 'c');
  assert.deepEqual(log, ['a', 'c']);
});

test('SSR and hydration reuse labeled triggers and mount default-open Portal content without stealing focus', async () => {
  const server = Bun.spawnSync([process.execPath, `${import.meta.dir}/fixtures/ssr-select.tsx`]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const inline = host.querySelector<HTMLElement>('[role=listbox]');
  const [first, second] = host.querySelectorAll<HTMLButtonElement>('[role=combobox]');
  assert.ok(inline?.hidden && first && second);
  assert.equal(first.textContent, 'Low');
  assert.equal(inline.dataset.uiMotion, 'panel-enter');
  const id = second.getAttribute('aria-controls');
  assert.ok(id && !document.getElementById(id));
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerSelect />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.ok(host.contains(first) && host.contains(second) && host.contains(inline));
    const portal = document.getElementById(id);
    assert.ok(portal && !portal.hidden);
    assert.equal(portal.parentElement, document.body);
    assert.equal(portal.dataset.uiMotion, 'none');
    assert.equal(document.activeElement, document.body);
    await act(async () => second.focus());
    await key('Home');
    await key('Enter');
    assert.equal(second.textContent, 'Low');
    assert.ok(portal.hidden);
  } finally {
    warnings.mockRestore();
  }
  await render(
    <StyledSelect
      items={items}
      aria-label="Custom"
      contentProps={{ 'data-ui-motion': 'custom' }}
    />,
  );
  assert.equal(host.querySelector<HTMLElement>('[role=listbox]')?.dataset.uiMotion, 'custom');
});
