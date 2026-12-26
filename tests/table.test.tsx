import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  Table,
  TableBody,
  type TableColumn,
  TableHead,
  type TableSort,
  TableSortButton,
  useTable,
} from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, type Ref, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { Table as StyledTable } from '../registry/ui/table';
import { ServerTable } from './fixtures/ssr-table';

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

const rows = Object.freeze([
  { name: 'A', score: 2, rank: 2 },
  { name: 'B', score: 1, rank: 3 },
  { name: 'C', score: 2, rank: 1 },
]);
type Row = (typeof rows)[number];
const columns: TableColumn<Row>[] = [
  { id: 'name', header: 'Name', cell: (row) => <strong>{row.name}</strong> },
  { id: 'score', header: 'Score', cell: (row) => row.score, compare: (a, b) => a.score - b.score },
  { id: 'rank', header: 'Rank', cell: (row) => row.rank, compare: (a, b) => a.rank - b.rank },
];
const props = { rows, columns, 'aria-label': 'Results', getRowKey: (row: Row) => row.name };
const ascending: TableSort = { column: 'score', direction: 'ascending' };
const descending: TableSort = { column: 'score', direction: 'descending' };
function order() {
  return Array.from(
    host.querySelectorAll('tbody tr'),
    (row) => row.firstElementChild?.textContent,
  ).join('');
}

function button(index = 0) {
  const element = host.querySelectorAll('button')[index];
  assert.ok(element);
  return element;
}

test('sorting is stable in both directions, preserves row identity, and restores input order', async () => {
  const log: (TableSort | null)[] = [];
  const ref = createRef<HTMLTableElement>();
  await render(
    <form>
      <Table ref={ref} {...props} onSortChange={(sort) => log.push(sort)} />
    </form>,
  );
  const table = ref.current;
  assert.ok(table);
  assert.equal(table.dataset.uiMotion, undefined);
  assert.equal(table.querySelectorAll('th[scope=col]').length, 3);
  assert.equal(table.querySelector('th')?.querySelector('button'), null);
  assert.equal(table.querySelectorAll('button').length, 2);
  const first = table.tBodies[0]?.rows[0];
  const score = button();
  assert.equal(score.type, 'button');
  assert.ok(score.querySelector('[aria-hidden=true]'));
  score.focus();
  await act(async () => score.click());
  assert.equal(order(), 'BAC');
  assert.equal(table.tBodies[0]?.rows[1], first);
  assert.equal(score.parentElement?.getAttribute('aria-sort'), 'ascending');
  await act(async () => score.click());
  assert.equal(order(), 'ACB');
  assert.equal(score.parentElement?.getAttribute('aria-sort'), 'descending');
  await act(async () => score.click());
  assert.equal(order(), 'ABC');
  assert.equal(document.activeElement, score);
  assert.equal(table.querySelector('[aria-sort]'), null);
  assert.deepEqual(log, [ascending, descending, null]);
  await act(async () => score.click());
  await act(async () => button(1).click());
  assert.equal(order(), 'CAB');
  assert.equal(table.querySelectorAll('[aria-sort]').length, 1);
  assert.equal(button(1).parentElement?.getAttribute('aria-sort'), 'ascending');
});

test('controlled sorting waits for the parent, disabled controls make no requests', async () => {
  const log: (TableSort | null)[] = [];
  const view = (sort: TableSort | null, disabled = false) => (
    <Table {...props} sort={sort} onSortChange={(next) => log.push(next)} disabled={disabled} />
  );
  await render(view(null));
  await act(async () => button().click());
  assert.deepEqual(log, [ascending]);
  assert.equal(order(), 'ABC');
  await render(view(ascending));
  assert.equal(order(), 'BAC');
  await act(async () => button().click());
  assert.equal(order(), 'BAC');
  await render(view(descending, true));
  assert.equal(order(), 'ACB');
  assert.ok(button().disabled);
  await act(async () => button().click());
  assert.deepEqual(log, [ascending, descending]);
});

test('new rows use the current sort, removing the sorted column clears only local state', async () => {
  const log: (TableSort | null)[] = [];
  const view = (cols: TableColumn<Row>[], data: readonly Row[]) => (
    <Table
      {...props}
      rows={data}
      columns={cols}
      defaultSort={ascending}
      onSortChange={(next) => log.push(next)}
      emptyText="No matches"
    />
  );
  await render(view(columns, []));
  const cell = host.querySelector('td');
  assert.equal(cell?.colSpan, 3);
  assert.equal(cell?.textContent, 'No matches');
  await render(view(columns, rows));
  assert.equal(order(), 'BAC');
  await render(view(columns.slice(0, 1), rows));
  assert.equal(order(), 'ABC');
  await render(view(columns, rows));
  assert.equal(order(), 'ABC');
  assert.deepEqual(log, []);
});

function Page({ offset }: { offset: number }) {
  const table = useTable(props);
  return (
    <table aria-label="Page">
      <TableHead table={table} />
      <TableBody
        table={table}
        getRowKey={props.getRowKey}
        rows={table.rows.slice(offset, offset + 2)}
      />
    </table>
  );
}

test('explicit parts sort before slicing and preserve order across page changes', async () => {
  await render(<Page offset={0} />);
  assert.equal(order(), 'AB');
  await act(async () => button(1).click());
  assert.equal(order(), 'CA');
  await render(<Page offset={2} />);
  assert.equal(order(), 'B');
});

function Custom({ cancel, ref }: { cancel: boolean; ref: Ref<HTMLButtonElement> }) {
  const table = useTable(props);
  return (
    <>
      <TableSortButton
        table={table}
        column="score"
        ref={ref}
        onClick={(e) => {
          if (cancel) e.preventDefault();
        }}
      >
        Sort
      </TableSortButton>
      <output>{table.rows.map((row) => row.name)}</output>
      <Table {...props} />
    </>
  );
}
test('standalone buttons respect cancellation and leave other instances alone', async () => {
  const ref = createRef<HTMLButtonElement>();
  await render(<Custom cancel ref={ref} />);
  assert.equal(ref.current, button());
  await act(async () => button().click());
  assert.equal(host.querySelector('output')?.textContent, 'ABC');
  await render(<Custom cancel={false} ref={ref} />);
  await act(async () => button().click());
  assert.equal(host.querySelector('output')?.textContent, 'BAC');
  assert.equal(order(), 'ABC');
  await render(null);
  assert.equal(ref.current, null);
});

function Actions({ log, disabled }: { log: (TableSort | null)[]; disabled: boolean }) {
  const table = useTable({ ...props, disabled, onSortChange: (next) => log.push(next) });
  return (
    <button
      type="button"
      onClick={() => {
        table.toggleSort('missing');
        table.toggleSort('name');
        table.toggleSort('score');
        table.toggleSort('score');
        table.toggleSort('score');
      }}
    >
      {table.rows.map((row) => row.name)}
    </button>
  );
}
test('hook actions read the latest local sort and ignore disabled, missing and static columns', async () => {
  const log: (TableSort | null)[] = [];
  await render(<Actions disabled log={log} />);
  await act(async () => button().click());
  assert.deepEqual(log, []);
  await render(<Actions disabled={false} log={log} />);
  await act(async () => button().click());
  assert.deepEqual(log, [ascending, descending, null]);
  assert.equal(button().textContent, 'ABC');
});

test('duplicate column ids and switching modes fail explicitly', async () => {
  assert.throws(
    () => renderToString(<Table {...props} columns={[...columns, ...columns]} />),
    /Duplicate table column/,
  );
  await render(<Table {...props} />);
  await assert.rejects(
    render(<Table {...props} sort={null} onSortChange={() => {}} />),
    /cannot switch/,
  );
});

test('SSR includes sorted rows and hydration reuses the same buttons and cells', async () => {
  const server = Bun.spawnSync([process.execPath, `${import.meta.dir}/fixtures/ssr-table.tsx`]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const table = host.querySelector('table');
  const first = host.querySelector('td');
  const trigger = button();
  assert.equal(table?.dataset.uiMotion, 'table');
  assert.equal(order(), 'BA');
  assert.equal(trigger.parentElement?.getAttribute('aria-sort'), 'descending');
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerTable />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.equal(host.querySelector('td'), first);
    assert.equal(button(), trigger);
    await act(async () => trigger.click());
    assert.equal(order(), 'AB');
    assert.equal(host.querySelector('[aria-sort]'), null);
  } finally {
    warnings.mockRestore();
  }
  for (const motion of ['none', 'custom']) {
    await render(<StyledTable {...props} data-ui-motion={motion} />);
    assert.equal(host.querySelector('table')?.dataset.uiMotion, motion);
  }
});
