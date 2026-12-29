import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxOption,
  Portal,
  useCombobox,
} from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

import { ServerCombobox } from './fixtures/ssr-combobox';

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

test('filtering keeps selection and form data until confirmation, Escape and Tab discard edits', async () => {
  const ref = createRef<HTMLInputElement>();
  const log: string[] = [];
  await render(
    <form>
      <Combobox
        ref={ref}
        name="choice"
        id="choice"
        aria-label="Choice"
        items={items}
        defaultValue="a"
        onValueChange={(v) => log.push(v)}
      />
    </form>,
  );
  const input = ref.current;
  const panel = host.querySelector<HTMLElement>('[role=listbox]');
  assert.ok(input?.form && panel?.hidden);
  const data = () => new window.FormData(input.form ?? undefined).getAll('choice');
  assert.equal(input.id, 'choice');
  assert.equal(input.getAttribute('aria-autocomplete'), 'list');
  assert.equal(input.getAttribute('aria-controls'), panel.id);
  assert.equal(panel.getAttribute('aria-labelledby'), input.id);
  await act(async () => input.click());
  assert.equal(input.selectionEnd, 5);
  await edit(input, '  AMm ');
  assert.equal(panel.textContent, 'Gamma');
  assert.equal(panel.firstElementChild?.id, input.getAttribute('aria-activedescendant'));
  assert.equal(panel.firstElementChild?.getAttribute('aria-selected'), 'false');
  assert.deepEqual(data(), ['a']);
  assert.equal(await key('Escape'), true);
  assert.equal(input.value, 'Alpha');
  assert.ok(panel.hidden);
  await edit(input, 'garbage');
  assert.equal(panel.querySelector('[role=status]')?.textContent, '无匹配选项');
  assert.equal(input.hasAttribute('aria-activedescendant'), false);
  assert.equal(await key('Enter'), true);
  assert.equal(await key('Tab'), false);
  assert.equal(input.value, 'Alpha');
  assert.deepEqual(log, []);
  await edit(input, 'gam');
  await key('Enter');
  assert.ok(panel.hidden);
  assert.equal(input.value, 'Gamma');
  assert.equal(document.activeElement, input);
  assert.deepEqual(data(), ['c']);
  assert.deepEqual(log, ['c']);
});

test('moving the highlight reuses search results until the query, items or filter change', async () => {
  let calls = 0;
  function matches(item: (typeof items)[number], term: string) {
    calls++;
    return item.label.toLowerCase().includes(term);
  }
  await render(<Combobox aria-label="Choice" items={items} filter={matches} />);
  const input = host.querySelector('input');
  assert.ok(input);
  await act(async () => input.focus());
  await edit(input, 'a');
  const afterSearch = calls;
  assert.ok(afterSearch > 0);
  await key('ArrowDown');
  assert.equal(host.querySelector('[data-active]')?.textContent, 'Gamma');
  await key('ArrowUp');
  assert.equal(host.querySelector('[data-active]')?.textContent, 'Alpha');
  assert.equal(calls, afterSearch);

  const updated = [...items, { value: 'd', label: 'Delta' }];
  await render(<Combobox aria-label="Choice" items={updated} filter={matches} />);
  await key('End');
  assert.equal(host.querySelector('[data-active]')?.textContent, 'Delta');
  await edit(input, 'et');
  assert.equal(host.querySelector('[role=listbox]')?.textContent, 'Beta');
  assert.equal(input.hasAttribute('aria-activedescendant'), false);
  await render(
    <Combobox aria-label="Choice" items={updated} filter={(item) => item.value === 'c'} />,
  );
  assert.equal(host.querySelector('[data-active]')?.textContent, 'Gamma');
});

test('navigation wraps, skips disabled results and preserves native editing keys', async () => {
  await render(<Combobox aria-label="Choice" items={items} />);
  const input = host.querySelector('input');
  assert.ok(input);
  const active = () => host.querySelector('[data-active]')?.textContent;
  await act(async () => input.focus());
  assert.equal(await key('Home'), false);
  assert.equal(await key('ArrowUp'), true);
  assert.equal(active(), 'Gamma');
  await key('ArrowDown');
  assert.equal(active(), 'Alpha');
  await key('ArrowDown');
  assert.equal(active(), 'Gamma');
  await key('Home');
  assert.equal(active(), 'Alpha');
  await key('End');
  assert.equal(active(), 'Gamma');
  assert.equal(await key(' '), false);
  assert.equal(await key('ArrowUp', { shiftKey: true }), false);
  assert.equal(await key('Home', { ctrlKey: true }), false);
  assert.equal(input.value, '');
  await edit(input, 'bet');
  const only = host.querySelector('button');
  assert.ok(only?.disabled);
  await act(async () => only.click());
  await key('ArrowDown');
  await key('Enter');
  assert.equal(active(), undefined);
  assert.equal(input.value, 'bet');
  await edit(input, '');
  assert.equal(host.querySelectorAll('[role=option]').length, 3);
  await key('Enter');
  assert.equal(input.value, 'Alpha');
});

test('IME draft, candidate navigation and Escape do not filter, close or commit the list', async () => {
  const cities = [
    { value: 'sh', label: '上海' },
    { value: 'hz', label: '杭州' },
    { value: 'sz', label: '苏州' },
  ];
  const log: string[] = [];
  await render(
    <Combobox aria-label="城市" items={cities} defaultOpen onValueChange={(v) => log.push(v)} />,
  );
  const input = host.querySelector('input');
  assert.ok(input);
  await act(async () => input.focus());
  await composition(input, 'compositionstart');
  await edit(input, 'zhou', true);
  assert.equal(input.value, 'zhou');
  assert.equal(await key('ArrowDown'), false);
  assert.equal(await key('Enter', { isComposing: true }), false);
  assert.equal(await key('Escape'), false);
  assert.equal(input.getAttribute('aria-expanded'), 'true');
  assert.equal(host.querySelectorAll('[role=option]').length, 3);
  assert.equal(host.querySelector('[data-active]')?.textContent, '上海');
  await composition(input, 'compositionend', '州');
  assert.equal(host.querySelectorAll('[role=option]').length, 2);
  assert.equal(await key('Enter', { keyCode: 229 }), false);
  assert.deepEqual(log, []);
  await key('ArrowDown');
  await key('Enter');
  assert.deepEqual(log, ['sz']);
  assert.equal(input.value, '苏州');
});

test('controlled parents can decline opening, choosing or closing independently', async () => {
  const log: (boolean | string)[] = [];
  const view = (value: string | null, open: boolean) => (
    <Combobox
      items={items}
      aria-label="Choice"
      value={value}
      open={open}
      onValueChange={(v) => log.push(v)}
      onOpenChange={(v) => log.push(v)}
    />
  );
  await render(view('a', false));
  const input = host.querySelector('input');
  assert.ok(input);
  await act(async () => input.click());
  assert.deepEqual(log, [true]);
  assert.equal(input.getAttribute('aria-expanded'), 'false');
  await render(view('a', true));
  await edit(input, 'gam');
  await key('Enter');
  assert.deepEqual(log, [true, 'c', false]);
  assert.equal(input.getAttribute('aria-expanded'), 'true');
  await render(view('a', false));
  assert.equal(input.value, 'Alpha');
  await render(view(null, true));
  assert.equal(input.value, '');
  assert.equal(host.querySelectorAll('[role=option]').length, 3);
  await render(view('c', false));
  assert.equal(input.value, 'Gamma');
});

test('form reset, disabling and removing items respect the full selection', async () => {
  const log: string[] = [];
  const view = (disabled = false, options = items) => (
    <>
      <form id="external" />
      <Combobox
        form="external"
        name="choice"
        defaultValue="a"
        aria-label="Choice"
        items={options}
        disabled={disabled}
        onValueChange={(v) => log.push(v)}
      />
    </>
  );
  await render(view());
  const input = host.querySelector('input');
  const form = host.querySelector('form');
  assert.ok(input && form);
  await act(async () => input.focus());
  await edit(input, 'gam');
  await key('Enter');
  await edit(input, 'unfinished');
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  await act(async () => form.reset());
  assert.equal(input.value, 'unfinished');
  await act(async () => form.reset());
  assert.equal(input.value, 'Alpha');
  assert.equal(input.getAttribute('aria-expanded'), 'false');
  await render(view(true));
  assert.ok(input.disabled);
  assert.equal(new window.FormData(form).has('choice'), false);
  await render(view(false, items.slice(1)));
  await render(view());
  assert.equal(input.value, '');
  assert.equal(new window.FormData(form).has('choice'), false);
  assert.deepEqual(log, ['c']);
  assert.throws(
    () => renderToString(<Combobox aria-label="Choice" items={[...items, ...items]} />),
    /Duplicate/,
  );
});

function Parts({ target, cancel }: { target: Element | null; cancel: boolean }) {
  const combobox = useCombobox({
    items: [
      { value: 'lin', label: '林悦', alias: 'lin yue' },
      { value: 'wu', label: '吴越', alias: 'wu yue' },
    ],
    filter: (item, term) => item.alias.startsWith(term),
  });
  return (
    <>
      <ComboboxInput
        combobox={combobox}
        aria-label="Parts"
        onChange={(e) => {
          if (cancel) e.preventDefault();
        }}
        onKeyDown={(e) => {
          if (cancel) e.preventDefault();
        }}
      />
      <Portal container={target}>
        <ComboboxContent combobox={combobox}>
          {combobox.filteredItems.map((item) => (
            <ComboboxOption
              key={item.value}
              combobox={combobox}
              value={item.value}
              onClick={(e) => {
                if (cancel) e.preventDefault();
              }}
            >
              {item.label}
            </ComboboxOption>
          ))}
        </ComboboxContent>
      </Portal>
    </>
  );
}

test('custom filtering and delayed Portal positioning preserve focus and caller cancellation', async () => {
  const target = document.createElement('div');
  const outside = document.createElement('button');
  document.body.append(target, outside);
  try {
    await render(<Parts target={null} cancel />);
    const input = host.querySelector('input');
    assert.ok(input);
    let y = 100;
    input.getBoundingClientRect = () => new window.DOMRect(80, y, 90, 30);
    await act(async () => input.focus());
    await key('ArrowDown');
    await edit(input, 'wu');
    assert.equal(input.value, '');
    assert.equal(input.getAttribute('aria-expanded'), 'false');
    await act(async () => input.click());
    await render(<Parts target={target} cancel />);
    const panel = target.querySelector<HTMLElement>('[role=listbox]');
    const first = target.querySelector('button');
    assert.ok(panel && !panel.hidden && first);
    assert.equal(panel.style.top, '138px');
    y += 40;
    window.dispatchEvent(new window.Event('scroll'));
    assert.equal(panel.style.top, '178px');
    await act(async () => first.click());
    await key('Escape');
    assert.equal(panel.hidden, false);
    assert.equal(input.value, '');
    await render(<Parts target={target} cancel={false} />);
    await edit(input, ' wu ');
    assert.equal(panel.textContent, '吴越');
    const match = panel.querySelector('button');
    assert.ok(match);
    assert.equal(
      match.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, cancelable: true })),
      false,
    );
    await act(async () => match.click());
    assert.equal(input.value, '吴越');
    assert.equal(document.activeElement, input);
    assert.ok(panel.hidden);
    await edit(input, 'lin');
    await act(async () => outside.focus());
    assert.equal(document.activeElement, outside);
    assert.ok(panel.hidden);
    assert.equal(input.value, '吴越');
    await render(null);
    assert.equal(target.childElementCount, 0);
  } finally {
    outside.remove();
    target.remove();
  }
});

test('SSR and hydration reuse inputs and attach an open Portal without stealing focus', async () => {
  const server = Bun.spawnSync([process.execPath, `${import.meta.dir}/fixtures/ssr-combobox.tsx`]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const inline = host.querySelector<HTMLElement>('[role=listbox]');
  const [first, second] = host.querySelectorAll<HTMLInputElement>('[role=combobox]');
  assert.ok(inline?.hidden && first && second);
  assert.equal(first.value, 'Low');
  assert.equal(first.dataset.uiMotion, 'colors');
  assert.equal(inline.dataset.uiMotion, 'panel-enter');
  assert.equal(second.value, 'High');
  const id = second.getAttribute('aria-controls');
  assert.ok(id && !document.getElementById(id));
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerCombobox />, {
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
    await edit(second, 'lo');
    await key('Enter');
    assert.equal(second.value, 'Low');
    assert.ok(portal.hidden);
  } finally {
    warnings.mockRestore();
  }
});

test('outside dismissal before compositionend does not reopen the list or replace the selection', async () => {
  const log: boolean[] = [];
  await render(
    <Combobox
      items={items}
      defaultValue="a"
      aria-label="Choice"
      onOpenChange={(open) => log.push(open)}
    />,
  );
  const input = host.querySelector('input');
  assert.ok(input);
  await act(async () => input.click());
  await composition(input, 'compositionstart');
  await edit(input, 'zhou', true);
  await act(async () => {
    document.body.dispatchEvent(new window.Event('pointerdown', { bubbles: true }));
  });
  await composition(input, 'compositionend', '州');
  await act(async () => input.blur());
  assert.deepEqual(log, [true, false]);
  assert.equal(input.value, 'Alpha');
  assert.equal(input.getAttribute('aria-expanded'), 'false');
  await act(async () => input.focus());
  await composition(input, 'compositionstart');
  await edit(input, 'g', true);
  await composition(input, 'compositionend', 'gam');
  assert.equal(host.querySelector('[role=listbox]')?.textContent, 'Gamma');
  await act(async () => input.blur());
  assert.equal(input.value, 'Alpha');
  assert.equal(input.getAttribute('aria-expanded'), 'false');
});
