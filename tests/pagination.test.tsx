import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { Pagination, PaginationButton, usePagination } from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, type Ref, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { Pagination as StyledPagination } from '../registry/ui/pagination';
import { ServerPagination } from './fixtures/ssr-pagination';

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

function button(label: string) {
  const node = host.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);
  assert.ok(node);
  return node;
}

function current() {
  return host.querySelector('[aria-current="page"]')?.textContent;
}

test('page navigation keeps native button semantics, focus and boundary states', async () => {
  const log: number[] = [];
  const ref = createRef<HTMLElement>();
  await render(
    <form>
      <Pagination
        ref={ref}
        pageCount={5}
        aria-label="Pages"
        onPageChange={(page) => log.push(page)}
      />
    </form>,
  );
  assert.equal(ref.current, host.querySelector('nav'));
  assert.equal(ref.current?.dataset.uiMotion, undefined);
  assert.equal(current(), '1');
  assert.equal(host.querySelectorAll('button').length, 7);
  for (const node of host.querySelectorAll('button')) assert.equal(node.type, 'button');
  assert.ok(button('上一页').disabled);
  await act(async () => button('第 1 页').click());
  await act(async () => button('下一页').click());
  assert.equal(current(), '2');
  const last = button('第 5 页');
  last.focus();
  await act(async () => last.click());
  assert.equal(current(), '5');
  assert.equal(document.activeElement, last);
  assert.ok(button('下一页').disabled);
  await act(async () => button('上一页').click());
  assert.deepEqual(log, [2, 5, 4]);
});

test('large collections show stable ends, a sliding window and decorative ellipses', async () => {
  const pages = () => Array.from(host.querySelectorAll('nav > *'), (node) => node.textContent);
  await render(<Pagination pageCount={1_000_000} aria-label="Pages" defaultPage={6} />);
  assert.deepEqual(pages(), ['‹', '1', '…', '5', '6', '7', '…', '1000000', '›']);
  assert.equal(host.querySelectorAll('span[aria-hidden=true]').length, 2);
  const seventh = button('第 7 页');
  seventh.focus();
  await act(async () => seventh.click());
  assert.equal(document.activeElement, seventh);
  assert.deepEqual(pages(), ['‹', '1', '…', '6', '7', '8', '…', '1000000', '›']);
  await act(async () => button('第 1000000 页').click());
  assert.deepEqual(pages(), [
    '‹',
    '1',
    '…',
    '999996',
    '999997',
    '999998',
    '999999',
    '1000000',
    '›',
  ]);
  await act(async () => button('第 1 页').click());
  assert.deepEqual(pages(), ['‹', '1', '2', '3', '4', '5', '…', '1000000', '›']);
});

test('controlled pages remain owned by the parent and disabled controls ignore input', async () => {
  const log: number[] = [];
  const view = (page: number, disabled = false) => (
    <Pagination
      aria-label="Pages"
      pageCount={3}
      page={page}
      disabled={disabled}
      onPageChange={(next) => log.push(next)}
    />
  );
  await render(view(1));
  await act(async () => button('下一页').click());
  assert.deepEqual(log, [2]);
  assert.equal(current(), '1');
  await render(view(2, true));
  assert.equal(current(), '2');
  assert.equal(host.querySelectorAll('button:enabled').length, 0);
  await act(async () => button('下一页').click());
  await render(view(9));
  assert.equal(current(), '3');
  assert.deepEqual(log, [2]);
});

test('shrinking the collection clamps the stored page without sending user events', async () => {
  const log: number[] = [];
  const view = (count: number) => (
    <Pagination
      aria-label="Pages"
      pageCount={count}
      defaultPage={9}
      onPageChange={(next) => log.push(next)}
    />
  );
  await render(view(9));
  await render(view(3));
  assert.equal(current(), '3');
  await render(view(9));
  assert.equal(current(), '3');
  await render(view(0));
  assert.equal(current(), undefined);
  assert.equal(host.querySelectorAll('button:disabled').length, 2);
  await render(view(1));
  assert.equal(current(), '1');
  assert.ok(button('上一页').disabled && button('下一页').disabled);
  await render(view(9));
  assert.equal(current(), '1');
  assert.deepEqual(log, []);
});

function Parts({ ref, cancel }: { ref: Ref<HTMLButtonElement>; cancel: boolean }) {
  const pagination = usePagination({ pageCount: 3 });
  return (
    <>
      <PaginationButton
        ref={ref}
        pagination={pagination}
        page="next"
        aria-label="More"
        onClick={(event) => {
          if (cancel) event.preventDefault();
        }}
      >
        More
      </PaginationButton>
      <output>{pagination.page}</output>
      <PaginationButton pagination={pagination} page={5} />
      <Pagination aria-label="Other" pageCount={4} />
    </>
  );
}

test('custom buttons forward refs, honor cancellation and share only their own pagination', async () => {
  const ref = createRef<HTMLButtonElement>();
  await render(<Parts ref={ref} cancel />);
  assert.equal(ref.current, button('More'));
  assert.ok(button('第 5 页').disabled);
  await act(async () => button('More').click());
  assert.equal(host.querySelector('output')?.textContent, '1');
  await render(<Parts ref={ref} cancel={false} />);
  await act(async () => button('More').click());
  assert.equal(host.querySelector('output')?.textContent, '2');
  assert.equal(current(), '1');
  await render(null);
  assert.equal(ref.current, null);
});

function Actions({ log, disabled }: { log: number[]; disabled: boolean }) {
  const { page, goTo } = usePagination({
    pageCount: 4,
    disabled,
    onPageChange: (next) => log.push(next),
  });
  return (
    <button
      type="button"
      aria-label="Run"
      onClick={() => {
        goTo('previous');
        goTo(0);
        goTo(1.5);
        goTo(Number.NaN);
        goTo(5);
        goTo('next');
        goTo('next');
        goTo(3);
        goTo('next');
        goTo('next');
      }}
    >
      {page}
    </button>
  );
}

test('hook actions read the latest page, ignore invalid targets and stop at the boundary', async () => {
  const log: number[] = [];
  await render(<Actions log={log} disabled />);
  await act(async () => button('Run').click());
  assert.deepEqual(log, []);
  await render(<Actions log={log} disabled={false} />);
  await act(async () => button('Run').click());
  assert.deepEqual(log, [2, 3, 4]);
  assert.equal(button('Run').textContent, '4');
});

test('invalid configurations and switching modes fail explicitly', async () => {
  for (const pageCount of [-1, 2.5, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(
      () => renderToString(<Pagination aria-label="Bad" pageCount={pageCount} />),
      /pageCount/,
    );
  }
  assert.throws(
    () => renderToString(<Pagination aria-label="Bad" pageCount={8} defaultPage={Number.NaN} />),
    /safe integer/,
  );
  await render(<Pagination aria-label="Pages" pageCount={5} />);
  await assert.rejects(
    render(<Pagination aria-label="Pages" pageCount={5} page={1} onPageChange={() => {}} />),
    /cannot switch/,
  );
});

test('SSR and hydration preserve current page, empty navigation and interactive buttons', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-pagination.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const [nav, empty] = host.querySelectorAll('nav');
  assert.ok(nav && empty);
  assert.equal(nav.dataset.uiMotion, 'pagination');
  assert.equal(current(), '6');
  assert.equal(empty.querySelectorAll('button:disabled').length, 2);
  const next = button('下一页');
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerPagination />, { onRecoverableError: (e) => errors.push(e) });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.ok(host.contains(nav) && host.contains(empty));
    assert.equal(button('下一页'), next);
    await act(async () => next.click());
    assert.equal(current(), '7');
  } finally {
    warnings.mockRestore();
  }
  for (const motion of ['none', 'custom']) {
    await render(<StyledPagination aria-label="Style" pageCount={2} data-ui-motion={motion} />);
    assert.equal(host.querySelector('nav')?.dataset.uiMotion, motion);
  }
});
