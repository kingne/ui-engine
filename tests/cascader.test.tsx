import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { Cascader, Portal, type UseCascaderReturn, useCascader } from '@kingne/ui-engine-react';
import { CascaderContent, CascaderTrigger, Cascader as StyledCascader } from '@kingne/ui-engine-react/ui';
import { act, createRef, type ReactNode, type Ref, StrictMode, useImperativeHandle } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { ServerCascader } from './fixtures/ssr-cascader';

const items = [
  {
    value: 'cn',
    label: 'China',
    children: [
      { value: 'north', label: 'North', disabled: true },
      {
        value: 'east',
        label: 'East',
        children: [
          { value: 'sh', label: '上海' },
          { value: 'hz', label: '杭州', disabled: true },
          { value: 'nj', label: '南京' },
        ],
      },
    ],
  },
  { value: 'fr', label: 'France', children: [{ value: 'paris', label: 'Paris' }] },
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

function trigger() {
  const button = host.querySelector<HTMLButtonElement>('button[aria-haspopup="dialog"]');
  assert.ok(button);
  return button;
}

function panel() {
  const dialog = document.getElementById(trigger().getAttribute('aria-controls') ?? '');
  assert.ok(dialog);
  assert.equal(dialog.getAttribute('role'), 'dialog');
  return dialog;
}

function search() {
  const input = panel().querySelector<HTMLInputElement>('input[type="search"]');
  assert.ok(input);
  return input;
}

function rows() {
  return Array.from(panel().querySelectorAll<HTMLElement>('[role="treeitem"]'));
}

function row(label: string) {
  const item = rows().find((node) => node.textContent?.includes(label));
  assert.ok(item, `Missing cascader item: ${label}`);
  return item;
}

async function edit(value: string) {
  const input = search();
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
  assert.ok(setter);
  await act(async () => {
    input.focus();
    setter.call(input, value);
    input.dispatchEvent(new window.InputEvent('input', { bubbles: true }));
  });
}

async function key(key: string) {
  await act(async () => {
    document.activeElement?.dispatchEvent(
      new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
  });
}

test('keyboard travels between columns, skips disabled siblings and commits a complete path', async () => {
  const log: (boolean | string[])[] = [];
  await render(
    <Cascader
      label="Destination"
      items={items}
      placeholder="Choose"
      onOpenChange={(open) => log.push(open)}
      onValueChange={(path) => log.push(path)}
    />,
  );
  assert.equal(trigger().textContent, 'Choose');
  await act(async () => trigger().click());
  assert.ok(!host.contains(panel()) && panel().querySelector('[role="tree"]'));
  assert.equal(document.activeElement, search());
  await key('ArrowDown');
  assert.equal(document.activeElement, row('China'));
  await key('ArrowRight');
  assert.equal(document.activeElement, row('East'));
  await key('Enter');
  assert.equal(document.activeElement, row('上海'));
  await key('ArrowDown');
  assert.equal(document.activeElement, row('南京'));
  await key('Home');
  assert.equal(document.activeElement, row('上海'));
  await key('ArrowLeft');
  assert.equal(document.activeElement, row('East'));
  await key('ArrowRight');
  await key('End');
  assert.equal(document.activeElement, row('南京'));
  assert.deepEqual(log, [true]);
  await key('Enter');
  assert.deepEqual(log, [true, ['cn', 'east', 'nj'], false]);
  assert.match(trigger().textContent ?? '', /China.*East.*南京/);
  assert.equal(document.activeElement, trigger());
  assert.equal(trigger().getAttribute('aria-expanded'), 'false');
});

test('switching branches replaces deeper columns without committing a branch or disabled leaf', async () => {
  const choices: string[][] = [];
  const view = (disabled: boolean) => (
    <Cascader
      label="Destination"
      items={items}
      disabled={disabled}
      onValueChange={(path) => choices.push(path)}
    />
  );
  await render(view(true));
  assert.equal(trigger().disabled, true);
  await act(async () => trigger().click());
  assert.equal(trigger().getAttribute('aria-expanded'), 'false');
  await render(view(false));
  await act(async () => trigger().click());
  await act(async () => row('China').click());
  await act(async () => row('East').click());
  assert.equal(row('杭州').getAttribute('aria-disabled'), 'true');
  await act(async () => row('杭州').click());
  await act(async () => row('France').click());
  assert.equal(
    rows().some((node) => /上海|East/.test(node.textContent ?? '')),
    false,
  );
  assert.deepEqual(choices, []);
  await act(async () => row('Paris').click());
  assert.deepEqual(choices, [['fr', 'paris']]);
});

test('path search, clearing the query and bulk selection retain unrelated checked paths', async () => {
  const paris = ['fr', 'paris'];
  const shanghai = ['cn', 'east', 'sh'];
  const nanjing = ['cn', 'east', 'nj'];
  const changes: string[][][] = [];
  await render(
    <Cascader
      label="Destinations"
      items={items}
      multiple
      defaultOpen
      defaultValue={[paris]}
      emptyText="No results"
      onValueChange={(paths) => changes.push(paths)}
    />,
  );
  await edit('east');
  assert.match(row('上海').textContent ?? '', /China.*East.*上海/);
  assert.match(row('南京').textContent ?? '', /China.*East.*南京/);
  assert.equal(
    rows().some((node) => node.textContent?.includes('Paris')),
    false,
  );
  await act(async () => row('上海').click());
  assert.deepEqual(changes, [[shanghai, paris]]);
  assert.equal(trigger().getAttribute('aria-expanded'), 'true');
  await edit('unknown');
  assert.equal(rows().length, 0);
  assert.ok(panel().textContent?.includes('No results'));
  await edit('');
  assert.equal(row('China').getAttribute('aria-checked'), 'mixed');
  assert.equal(row('France').getAttribute('aria-checked'), 'true');
  await key('ArrowDown');
  assert.equal(document.activeElement, row('China'));
  await key(' ');
  assert.equal(row('China').getAttribute('aria-checked'), 'true');
  await key(' ');
  assert.deepEqual(changes, [[shanghai, paris], [shanghai, nanjing, paris], [paris]]);
  await key('Escape');
  assert.equal(document.activeElement, trigger());
});

test('a controlled parent can decline both the proposed path and the close request', async () => {
  const choices: string[][] = [];
  const opens: boolean[] = [];
  const view = (open: boolean, value: string[] | null) => (
    <Cascader
      label="Destination"
      items={items}
      open={open}
      value={value}
      onOpenChange={(next) => opens.push(next)}
      onValueChange={(next) => choices.push(next)}
    />
  );
  await render(view(false, null));
  await act(async () => trigger().click());
  assert.equal(trigger().getAttribute('aria-expanded'), 'false');
  await render(view(true, ['fr', 'paris']));
  await edit('上海');
  await act(async () => row('上海').click());
  assert.deepEqual(choices, [['cn', 'east', 'sh']]);
  assert.deepEqual(opens, [true, false]);
  assert.match(trigger().textContent ?? '', /Paris/);
  assert.equal(search().value, '上海');
  await render(view(false, ['cn', 'east', 'sh']));
  assert.match(trigger().textContent ?? '', /上海/);
  assert.equal(trigger().getAttribute('aria-expanded'), 'false');
});

test('paths distinguish repeated child keys, separators and duplicate siblings', async () => {
  const data = [
    { value: 'a/b', label: 'West', children: [{ value: 'c', label: 'Hall' }] },
    {
      value: 'a',
      label: 'East',
      children: [
        { value: 'b/c', label: 'Office' },
        { value: 'c', label: 'Hall' },
      ],
    },
    { value: 'closed', label: 'Closed', disabled: true, children: [{ value: 'c', label: 'Hall' }] },
  ];
  const changes: string[][][] = [];
  await render(
    <Cascader
      label="Rooms"
      multiple
      defaultOpen
      items={data}
      defaultValue={[['a/b', 'c']]}
      onValueChange={(next) => changes.push(next)}
    />,
  );
  await edit('Hall');
  assert.equal(rows().length, 3);
  assert.equal(row('West').getAttribute('aria-checked'), 'true');
  assert.equal(row('East').getAttribute('aria-checked'), 'false');
  assert.equal(row('Closed').getAttribute('aria-disabled'), 'true');
  await act(async () => row('Closed').click());
  await act(async () => row('East').click());
  await edit('East Office');
  await key('Enter');
  assert.deepEqual(changes, [
    [
      ['a/b', 'c'],
      ['a', 'c'],
    ],
    [
      ['a/b', 'c'],
      ['a', 'b/c'],
      ['a', 'c'],
    ],
  ]);
  assert.throws(
    () =>
      renderToString(
        <Cascader label="Invalid" items={[...data, { value: 'a', label: 'Duplicate' }]} />,
      ),
    /Duplicate cascader path/,
  );
});

test('controlled checkboxes toggle the enabled subtree while the label only changes columns', async () => {
  const disabled = ['cn', 'east', 'hz'];
  const changes: string[][][] = [];
  const view = (value: string[][]) => (
    <Cascader
      label="Destinations"
      items={items}
      multiple
      defaultOpen
      value={value}
      onValueChange={(next) => changes.push(next)}
    />
  );
  await render(view([disabled, ['fr', 'paris']]));
  await act(async () => row('China').click());
  await act(async () => row('East').click());
  assert.deepEqual(changes, []);
  const box = row('East').querySelector<HTMLElement>('[data-tree-check]');
  assert.ok(box);
  await act(async () => box.click());
  const all = [['cn', 'east', 'sh'], disabled, ['cn', 'east', 'nj'], ['fr', 'paris']];
  assert.deepEqual(changes, [all]);
  assert.equal(row('East').getAttribute('aria-checked'), 'false');
  await render(view(all));
  assert.equal(row('East').getAttribute('aria-checked'), 'true');
  await act(async () => box.click());
  assert.deepEqual(changes[1], [disabled, ['fr', 'paris']]);
  assert.equal(panel().hidden, false);
});

function Parts({
  target,
  button,
  cancel,
  motion,
}: {
  target: Element | null;
  button: Ref<HTMLButtonElement>;
  cancel: boolean;
  motion?: string;
}) {
  const picker = useCascader({ items });
  return (
    <>
      <CascaderTrigger
        picker={picker}
        label="Parts"
        ref={button}
        onClick={(event) => {
          if (cancel) event.preventDefault();
        }}
        onKeyDown={(event) => {
          if (cancel) event.preventDefault();
        }}
      />
      <Portal container={target}>
        <CascaderContent
          picker={picker}
          label="Parts"
          dir="rtl"
          {...(motion ? { 'data-ui-motion': motion } : {})}
        />
      </Portal>
      <StyledCascader label="Other" items={items} data-ui-motion="none" />
    </>
  );
}

test('parts support a delayed Portal, canceled actions, RTL and independent motion settings', async () => {
  const button = createRef<HTMLButtonElement>();
  const target = document.createElement('div');
  document.body.append(target);
  try {
    await render(<Parts target={null} button={button} cancel />);
    assert.equal(button.current, trigger());
    assert.equal(trigger().dataset.uiMotion, 'colors');
    await act(async () => {
      trigger().click();
      trigger().focus();
    });
    await key('ArrowDown');
    assert.equal(trigger().getAttribute('aria-expanded'), 'false');
    await render(<Parts target={null} button={button} cancel={false} />);
    await key('ArrowDown');
    assert.equal(document.getElementById(trigger().getAttribute('aria-controls') ?? ''), null);
    await render(<Parts target={target} button={button} cancel={false} />);
    assert.equal(panel().parentElement, target);
    assert.equal(panel().dataset.uiMotion, 'panel-enter');
    await key('ArrowDown');
    await key('ArrowLeft');
    assert.equal(document.activeElement, row('East'));
    await key('ArrowRight');
    assert.equal(document.activeElement, row('China'));
    await key('ArrowUp');
    assert.equal(document.activeElement, search());
    await render(<Parts target={target} button={button} cancel={false} motion="custom" />);
    assert.equal(panel().dataset.uiMotion, 'custom');
    await key('Escape');
    const other = host.querySelector<HTMLButtonElement>('[aria-label="Other"]');
    assert.ok(other);
    await act(async () => other.click());
    assert.ok(panel().hidden);
    assert.equal(
      document.querySelector<HTMLElement>('[role=dialog]:not([hidden])')?.dataset.uiMotion,
      'none',
    );
    await render(null);
    assert.equal(button.current, null);
    assert.equal(target.childElementCount, 0);
  } finally {
    target.remove();
  }
});

function Custom({ ref, empty }: { ref: Ref<UseCascaderReturn>; empty?: boolean }) {
  const picker = useCascader({
    items: empty ? [] : items,
    defaultOpen: true,
    multiple: true,
    filter: (path, query) => path.includes(query),
    getItemText: (node) => node.value,
  });
  useImperativeHandle(ref, () => picker);
  return <output>{picker.summary}</output>;
}

test('standalone hook preserves fresh writes, restores the route after search and forgets deleted paths', async () => {
  const ref = createRef<UseCascaderReturn>();
  await render(<Custom ref={ref} />);
  await act(async () => {
    ref.current?.browse(['cn', 'east']);
    ref.current?.select(['cn', 'east', 'nj']);
    ref.current?.select(['fr', 'paris']);
    ref.current?.select(['cn', 'east', 'hz']);
  });
  assert.equal(host.textContent, 'cn / east / nj、fr / paris');
  assert.equal(ref.current?.columns.length, 3);
  await act(async () => ref.current?.setQuery('fr'));
  assert.equal(ref.current?.columns.length, 1);
  await act(async () => ref.current?.setQuery(''));
  assert.deepEqual(ref.current?.activePath, ['cn', 'east']);
  const first = ref.current?.columns[0]?.[0];
  assert.ok(first);
  await act(async () => {
    ref.current?.tree.toggleExpanded(first.value);
    ref.current?.tree.toggleExpanded(first.value);
  });
  assert.deepEqual(ref.current?.activePath, ['cn']);
  await render(<Custom ref={ref} empty />);
  await render(<Custom ref={ref} />);
  assert.deepEqual(ref.current?.value, []);
  assert.equal(ref.current?.columns.length, 1);
});

test('SSR renders a selected path and hydrates the original trigger before opening the portal', async () => {
  const server = Bun.spawnSync([process.execPath, `${import.meta.dir}/fixtures/ssr-cascader.tsx`]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const original = trigger();
  assert.match(original.textContent ?? '', /France.*Paris/);
  assert.equal(host.querySelector('[role="dialog"]'), null);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(
        host,
        <StrictMode>
          <ServerCascader />
        </StrictMode>,
        {
          onRecoverableError: (error) => errors.push(error),
        },
      );
    });
    assert.equal(trigger(), original);
    assert.equal(document.activeElement, search());
    const dialog = panel();
    await edit('Lyon');
    await act(async () => row('Lyon').click());
    assert.match(original.textContent ?? '', /France.*Lyon/);
    assert.equal(document.activeElement, original);
    await act(async () => original.click());
    assert.equal(search().value, '');
    await act(async () => root?.unmount());
    root = undefined;
    assert.equal(dialog.isConnected, false);
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
  } finally {
    warnings.mockRestore();
  }
});
