import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  Checkbox,
  CheckboxGroupAll,
  CheckboxGroupItem,
  type UseRowSelectionOptions,
  useRowSelection,
} from '@kingne/ui-engine-react';
import { act, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { ServerRowSelection } from './fixtures/ssr-row-selection';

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

interface Row {
  id: string;
  locked?: boolean;
}
const first: Row[] = [{ id: 'a' }, { id: 'b', locked: true }, { id: 'c' }];
const second: Row[] = [{ id: 'd' }, { id: 'e' }];
const keys = {
  getRowKey: (row: Row) => row.id,
  isRowDisabled: (row: Row) => !!row.locked,
};
function Rows(props: UseRowSelectionOptions<Row>) {
  const selection = useRowSelection(props);
  return (
    <>
      <CheckboxGroupAll aria-label="All" group={selection.page} />
      {props.rows.map((row) => (
        <CheckboxGroupItem key={row.id} aria-label={row.id} value={row.id} group={selection.page} />
      ))}
      <output>{selection.value.join(',')}</output>
      <span>{selection.page.value.join(',')}</span>
      <button type="button" onClick={selection.reset}>
        Reset
      </button>
    </>
  );
}
function input(label: string) {
  const element = host.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`);
  assert.ok(element);
  return element;
}
const allKeys = () => host.querySelector('output')?.textContent;
const pageKeys = () => host.querySelector('span')?.textContent;
const click = async (label: string) => act(async () => input(label).click());

test('individual and bulk actions retain disabled and off-page keys with one notification per change', async () => {
  const log: string[][] = [];
  const view = (rows: Row[]) => (
    <Rows
      {...keys}
      rows={rows}
      defaultValue={['b', 'd', 'b']}
      onValueChange={(next) => log.push(next)}
    />
  );
  await render(view(first));
  assert.equal(allKeys(), 'b,d');
  assert.equal(pageKeys(), 'b');
  assert.ok(input('b').checked && input('b').disabled);
  assert.ok(!input('All').checked && !input('All').indeterminate);
  await click('b');
  await click('a');
  assert.ok(input('All').indeterminate);
  await click('All');
  assert.ok(input('All').checked);
  assert.equal(pageKeys(), 'a,b,c');
  await render(view(second));
  assert.ok(input('d').checked && input('All').indeterminate);
  await click('All');
  assert.equal(allKeys(), 'b,d,a,c,e');
  await render(view(first));
  assert.ok(input('All').checked);
  await click('All');
  assert.equal(pageKeys(), 'b');
  await render(view(second));
  assert.ok(input('All').checked);
  assert.deepEqual(log, [
    ['b', 'd', 'a'],
    ['b', 'd', 'a', 'c'],
    ['b', 'd', 'a', 'c', 'e'],
    ['b', 'd', 'e'],
  ]);
  await act(async () => host.querySelector('button')?.click());
  assert.equal(allKeys(), 'b,d');
  assert.equal(log.length, 4);
});

test('controlled parents can refuse page and item changes and replace the entire selection', async () => {
  const log: string[][] = [];
  const view = (value: string[]) => (
    <Rows {...keys} rows={first} value={value} onValueChange={(next) => log.push(next)} />
  );
  await render(view(['d', 'a']));
  await click('All');
  assert.ok(input('All').indeterminate);
  assert.equal(input('c').checked, false);
  await click('a');
  assert.ok(input('a').checked);
  assert.deepEqual(log, [['d', 'a', 'c'], ['d']]);
  await render(view(['d', 'c', 'a']));
  assert.ok(input('All').checked);
  assert.equal(pageKeys(), 'a,c');
  await click('All');
  assert.deepEqual(log.at(-1), ['d']);
  await render(view([]));
  assert.equal(allKeys(), '');
  assert.equal(input('All').checked, false);
});

test('empty, filtered, reordered and fully disabled pages keep selection by key', async () => {
  const log: string[][] = [];
  const view = (rows: Row[], disabled = false) => (
    <Rows
      {...keys}
      rows={rows}
      defaultValue={['c', 'a']}
      disabled={disabled}
      onValueChange={(next) => log.push(next)}
    />
  );
  await render(view([]));
  assert.ok(input('All').disabled);
  assert.equal(allKeys(), 'c,a');
  await render(view([{ id: 'c', locked: true }]));
  assert.ok(input('All').disabled && !input('All').checked && !input('All').indeterminate);
  assert.ok(input('c').checked);
  await render(view(first, true));
  assert.ok(input('All').disabled && input('a').disabled);
  await click('All');
  await click('a');
  await render(view([{ id: 'd' }, { id: 'a' }, { id: 'c' }]));
  assert.equal(pageKeys(), 'a,c');
  assert.equal(allKeys(), 'c,a');
  assert.ok(input('All').indeterminate);
  assert.deepEqual(log, []);
});

function Actions({ log }: { log: string[][] }) {
  const { page, value, isSelected } = useRowSelection({
    ...keys,
    rows: first,
    defaultValue: ['d'],
    onValueChange(next) {
      log.push([...next]);
      next.length = 0;
    },
  });
  return (
    <button
      type="button"
      data-other={isSelected('d')}
      onClick={() => {
        page.toggle('d');
        page.toggle('b');
        page.toggle('a');
        page.setChecked('a', true);
        page.selectAll();
        page.selectAll();
        page.clearAll();
        page.clearAll();
        page.toggle('c');
      }}
    >
      {value.join(',')}
    </button>
  );
}

test('consecutive hook actions use the latest snapshot and isolate callback arrays', async () => {
  const log: string[][] = [];
  await render(<Actions log={log} />);
  const button = host.querySelector('button');
  assert.ok(button);
  await act(async () => button.click());
  assert.equal(button.dataset.other, 'true');
  assert.equal(button.textContent, 'd,c');
  assert.deepEqual(log, [['d', 'a'], ['d', 'a', 'c'], ['d'], ['d', 'c']]);
});

function Independent({ cancel }: { cancel: boolean }) {
  const left = useRowSelection({ ...keys, rows: first });
  const right = useRowSelection({ ...keys, rows: first });
  return (
    <>
      <CheckboxGroupItem
        group={left.page}
        value="a"
        aria-label="left"
        onChange={(event) => {
          if (cancel) event.preventDefault();
        }}
      />
      <Checkbox
        aria-label="right"
        checked={right.page.isChecked('a')}
        onCheckedChange={(next) => right.page.setChecked('a', next === true)}
      />
    </>
  );
}

test('cancelled native input and separate selections for the same row stay independent', async () => {
  await render(<Independent cancel />);
  await click('left');
  assert.ok(!input('left').checked);
  await click('right');
  assert.ok(input('right').checked && !input('left').checked);
  await render(<Independent cancel={false} />);
  await click('left');
  assert.ok(input('left').checked && input('right').checked);
});

test('duplicate keys and switching ownership fail explicitly', async () => {
  assert.throws(() => renderToString(<Rows {...keys} rows={[...first, ...first]} />), /Duplicate/);
  await render(<Rows {...keys} rows={first} />);
  await assert.rejects(
    render(<Rows {...keys} rows={first} value={[]} onValueChange={() => {}} />),
    /cannot switch/,
  );
});

test('SSR exposes mixed state, hydration reuses cells and inputs and enables page actions', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-row-selection.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const all = input('Select page');
  const a = input('a');
  const row = a.closest('tr');
  assert.ok(row && a.checked && input('b').disabled);
  assert.ok(all.hasAttribute('data-indeterminate') && !all.indeterminate);
  assert.equal(allKeys(), 'other,a');
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerRowSelection />, {
        onRecoverableError: (e) => errors.push(e),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.equal(input('Select page'), all);
    assert.equal(input('a'), a);
    assert.equal(a.closest('tr'), row);
    assert.ok(all.indeterminate);
    await click('Select page');
    assert.equal(allKeys(), 'other,a,c');
    assert.ok(all.checked && !all.indeterminate && !input('b').checked);
    await click('a');
    assert.ok(all.indeterminate);
  } finally {
    warnings.mockRestore();
  }
});
