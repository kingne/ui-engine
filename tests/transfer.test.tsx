import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { Transfer, useTransfer } from '@kingne/ui-engine-react';
import { Transfer as StyledTransfer, TransferButton, TransferList } from '@kingne/ui-engine-react/ui';
import { act, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { ServerTransfer } from './fixtures/ssr-transfer';

const items = [
  { value: 'a', label: '文档 A' },
  { value: 'b', label: '文档 B', disabled: true },
  { value: 'c', label: '文档 C' },
  { value: 'd', label: 'Release' },
  { value: 'e', label: 'Design' },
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

type Side = 'source' | 'target';

function list(side: Side) {
  const panel = host.querySelector<HTMLFieldSetElement>(`fieldset[data-side="${side}"]`);
  assert.ok(panel);
  const search = panel.querySelector<HTMLInputElement>('input:not([type=checkbox])');
  const [all, ...rows] = panel.querySelectorAll<HTMLInputElement>('input[type=checkbox]');
  assert.ok(search && all);
  return { panel, search, all, keys: rows.map((input) => input.value) };
}

function item(value: string) {
  const input = host.querySelector<HTMLInputElement>(`input[type=checkbox][value="${value}"]`);
  assert.ok(input, `Missing item: ${value}`);
  return input;
}

function move(to: Side) {
  const button = host.querySelector<HTMLButtonElement>(`button[data-to="${to}"]`);
  assert.ok(button);
  return button;
}

async function click(element: HTMLElement) {
  await act(async () => element.click());
}

async function edit(side: Side, value: string) {
  const input = list(side).search;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
  assert.ok(setter);
  await act(async () => {
    setter.call(input, value);
    input.dispatchEvent(new window.InputEvent('input', { bubbles: true }));
  });
}

async function key(key: string) {
  const event = new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  await act(async () => {
    document.activeElement?.dispatchEvent(event);
  });
  return event.defaultPrevented;
}

test('both directions emit one ordered snapshot per move and clear only moved checks', async () => {
  const changes: string[][] = [];
  await render(
    <Transfer
      aria-label="Files"
      items={items}
      defaultValue={['d', 'b']}
      onValueChange={(next) => changes.push(next)}
    />,
  );
  assert.deepEqual(list('target').keys, ['b', 'd']);
  assert.ok(move('source').disabled && move('target').disabled);
  await click(list('target').all);
  assert.ok(item('b').disabled && !item('b').checked && item('d').checked);
  await click(item('c'));
  await click(item('a'));
  assert.deepEqual(changes, []);
  await click(move('target'));
  assert.deepEqual(list('target').keys, ['a', 'b', 'c', 'd']);
  assert.ok(item('d').checked && !item('a').checked && !item('c').checked);
  assert.ok(list('target').all.indeterminate);
  await click(move('source'));
  assert.deepEqual(changes, [
    ['a', 'b', 'c', 'd'],
    ['a', 'b', 'c'],
  ]);
  assert.deepEqual(list('source').keys, ['d', 'e']);
  assert.ok(!item('d').checked && move('source').disabled && move('target').disabled);
});

test('independent filters scope bulk checks and moves without discarding hidden checks', async () => {
  const changes: string[][] = [];
  await render(
    <Transfer
      aria-label="Files"
      items={items}
      defaultValue={['e']}
      emptyText="No matches"
      onValueChange={(next) => changes.push(next)}
    />,
  );
  await click(item('d'));
  await edit('target', 'Design');
  await edit('source', '文档');
  const { all } = list('source');
  assert.ok(move('target').disabled && !all.checked && !all.indeterminate);
  await click(item('a'));
  assert.ok(all.indeterminate);
  await click(all);
  assert.ok(all.checked && !all.indeterminate && !item('b').checked);
  await click(move('target'));
  assert.deepEqual(changes, [['a', 'c', 'e']]);
  assert.deepEqual(list('target').keys, ['e']);
  assert.deepEqual(list('source').keys, ['b']);
  assert.ok(list('source').all.disabled);
  await edit('source', 'missing');
  assert.ok(list('source').panel.textContent?.includes('No matches'));
  await edit('source', '');
  assert.ok(item('d').checked && list('source').all.checked);
  await edit('target', '');
  assert.deepEqual(list('target').keys, ['a', 'c', 'e']);
  await click(move('target'));
  assert.deepEqual(changes[1], ['a', 'c', 'd', 'e']);
});

test('controlled refusal keeps checks available until the parent accepts the move', async () => {
  const changes: string[][] = [];
  const view = (value: string[], disabled = false) => (
    <Transfer
      aria-label="Files"
      items={items}
      value={value}
      disabled={disabled}
      onValueChange={(next) => changes.push(next)}
    />
  );
  await render(view([]));
  await click(item('a'));
  await click(move('target'));
  assert.deepEqual(changes, [['a']]);
  assert.deepEqual(list('target').keys, []);
  assert.ok(item('a').checked && !move('target').disabled);
  await render(view(['a']));
  assert.deepEqual(list('target').keys, ['a']);
  assert.ok(!item('a').checked && move('source').disabled);
  await render(view(['a'], true));
  await click(list('source').all);
  await click(move('target'));
  assert.ok(!item('c').checked && move('target').disabled);
  assert.deepEqual(changes, [['a']]);
});

test('keyboard navigation skips disabled options and Enter transfers checked rows only', async () => {
  await render(<Transfer aria-label="Files" items={items} />);
  await act(async () => list('source').search.focus());
  await key('ArrowDown');
  assert.equal(document.activeElement, item('a'));
  await key('ArrowDown');
  assert.equal(document.activeElement, item('c'));
  await key('ArrowUp');
  assert.equal(document.activeElement, item('a'));
  assert.equal(await key(' '), false);
  // jsdom does not synthesize the native checkbox click after a Space keypress.
  await click(item('a'));
  await key('End');
  assert.equal(document.activeElement, item('e'));
  await key('Home');
  assert.equal(document.activeElement, item('a'));
  await key('ArrowDown');
  assert.equal(await key('Enter'), true);
  assert.equal(document.activeElement, item('c'));
  assert.deepEqual(list('target').keys, ['a']);
  assert.deepEqual(list('source').keys, ['b', 'c', 'd', 'e']);
});

test('focus stays on the origin side after a row or an action button disappears', async () => {
  await render(<Transfer aria-label="Files" items={items} />);
  await click(item('a'));
  item('a').focus();
  await key('Enter');
  assert.equal(document.activeElement, item('c'));
  await click(item('a'));
  move('source').focus();
  await click(move('source'));
  assert.equal(document.activeElement, list('target').search);
  await click(list('source').all);
  list('source').all.focus();
  await key('Enter');
  assert.equal(document.activeElement, list('source').search);
  assert.deepEqual(list('source').keys, ['b']);
  assert.ok(list('source').all.disabled);
});

test('a new disabled flag, removal or reassignment clears even a hidden pending check', async () => {
  const view = (rows: typeof items, value: string[]) => (
    <Transfer aria-label="Files" items={rows} value={value} onValueChange={() => {}} />
  );
  await render(view(items, []));
  await click(list('source').all);
  await edit('source', 'Release');
  const next = items
    .filter((row) => row.value !== 'a')
    .map((row) => (row.value === 'c' ? { ...row, disabled: true } : row));
  await render(view(next, ['e']));
  await render(view(items, []));
  await edit('source', '');
  assert.ok(!item('a').checked && !item('c').checked && !item('e').checked);
  assert.ok(item('d').checked && list('source').all.indeterminate);
});

test('the search input leaves composition and caret keys alone and supports a custom filter', async () => {
  await render(
    <Transfer aria-label="Files" items={items} filter={(entry, term) => entry.value === term} />,
  );
  const { search } = list('source');
  search.focus();
  await act(async () => {
    search.dispatchEvent(new window.CompositionEvent('compositionstart', { bubbles: true }));
  });
  await edit('source', ' c ');
  assert.equal(await key('ArrowDown'), false);
  assert.equal(await key('Enter'), false);
  assert.equal(list('source').keys.length, items.length);
  await act(async () => {
    search.dispatchEvent(new window.CompositionEvent('compositionend', { bubbles: true }));
  });
  assert.deepEqual(list('source').keys, ['c']);
  assert.equal(await key('Home'), false);
  assert.equal(await key('Enter'), true);
  assert.equal(await key('Escape'), true);
  assert.equal(search.value, '');
  await key('ArrowUp');
  assert.equal(document.activeElement, item('e'));
});

function Parts({ cancel }: { cancel: boolean }) {
  const transfer = useTransfer({ items });
  return (
    <>
      <TransferList
        transfer={transfer}
        side="source"
        data-ui-motion="none"
        onKeyDown={(event) => {
          if (cancel) event.preventDefault();
        }}
      />
      <TransferButton
        transfer={transfer}
        to="target"
        data-ui-motion="custom"
        onClick={(event) => {
          if (cancel) event.preventDefault();
        }}
      >
        Add
      </TransferButton>
      <TransferList transfer={transfer} side="target" />
      <StyledTransfer aria-label="Other files" items={items} data-ui-motion="none" />
    </>
  );
}

test('standalone parts honor canceled actions, custom motion and independent instances', async () => {
  await render(<Parts cancel />);
  const other = host.querySelector('[aria-label="Other files"]');
  assert.ok(other);
  assert.equal(
    other.querySelectorAll('[data-ui-motion="none"]').length,
    other.querySelectorAll('input,button').length,
  );
  assert.equal(move('target').dataset.uiMotion, 'custom');
  assert.equal(list('source').search.dataset.uiMotion, 'none');
  assert.equal(list('target').all.dataset.uiMotion, 'colors');
  list('source').search.focus();
  await key('ArrowDown');
  assert.equal(document.activeElement, list('source').search);
  await click(item('a'));
  await click(move('target'));
  assert.ok(item('a').checked);
  assert.ok(!other.querySelector('input:checked'));
  await render(<Parts cancel={false} />);
  await click(move('target'));
  assert.deepEqual(list('target').keys, ['a']);
  assert.equal(other.querySelectorAll('[data-side=target] input[type=checkbox]').length, 1);
});

function Actions({ changes }: { changes: string[][] }) {
  const { source, target, value, move } = useTransfer({
    items,
    defaultValue: ['d', 'd', 'missing'],
    onValueChange(next) {
      changes.push([...next]);
      next.length = 0;
    },
  });
  return (
    <button
      type="button"
      onClick={() => {
        source.group.toggle('c');
        source.group.toggle('b');
        move('target');
        move('target');
        target.group.toggle('d');
        move('source');
      }}
    >
      {value.join(',')}
    </button>
  );
}

test('pure hook reads consecutive actions synchronously and isolates callback arrays', async () => {
  const changes: string[][] = [];
  await render(<Actions changes={changes} />);
  const button = host.querySelector('button');
  assert.ok(button);
  assert.equal(button.textContent, 'd');
  await click(button);
  assert.deepEqual(changes, [['c', 'd'], ['c']]);
  assert.equal(button.textContent, 'c');
});

function FilterActions({ changes }: { changes: string[][] }) {
  const { source, target, move } = useTransfer({
    items,
    onValueChange: (next) => changes.push(next),
  });
  return (
    <button
      type="button"
      onClick={() => {
        source.setQuery('文档');
        source.group.selectAll();
        source.setQuery('文档 A');
        move('target');
        target.group.toggle('a');
        move('source');
        source.setQuery('');
        move('target');
      }}
    >
      {source.items.length}
    </button>
  );
}

test('same-event filtering, all checks and round trips use the latest list on each side', async () => {
  const changes: string[][] = [];
  await render(<FilterActions changes={changes} />);
  const button = host.querySelector('button');
  assert.ok(button);
  await click(button);
  assert.deepEqual(changes, [['a'], [], ['c']]);
  assert.equal(button.textContent, '4');
});

test('duplicate keys and changes in ownership fail explicitly', async () => {
  assert.throws(
    () => renderToString(<Transfer aria-label="Files" items={[...items, ...items]} />),
    /Duplicate/,
  );
  await render(<Transfer aria-label="Files" items={items} />);
  await assert.rejects(
    render(<Transfer aria-label="Files" items={items} value={[]} onValueChange={() => {}} />),
    /cannot switch/,
  );
});

test('SSR partitions both lists and hydration reuses their controls before the first move', async () => {
  const server = Bun.spawnSync([process.execPath, `${import.meta.dir}/fixtures/ssr-transfer.tsx`]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const source = list('source');
  const target = list('target');
  const first = item('a');
  assert.deepEqual(source.keys, ['a', 'b']);
  assert.deepEqual(target.keys, ['c']);
  assert.ok(item('b').disabled);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(
        host,
        <StrictMode>
          <ServerTransfer />
        </StrictMode>,
        {
          onRecoverableError: (error) => errors.push(error),
        },
      );
    });
    assert.equal(list('source').search, source.search);
    assert.equal(list('target').all, target.all);
    assert.equal(item('a'), first);
    await click(first);
    await click(move('target'));
    assert.deepEqual(list('target').keys, ['a', 'c']);
    assert.deepEqual(list('source').keys, ['b']);
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
  } finally {
    warnings.mockRestore();
  }
});
