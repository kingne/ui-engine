import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { Portal, TreeSelect, type UseTreeSelectReturn, useTreeSelect } from '@kingne/ui-engine-react';
import {
  TreeSelect as StyledTreeSelect,
  TreeSelectContent,
  TreeSelectTrigger,
} from '@kingne/ui-engine-react/ui';
import { act, createRef, type ReactNode, type Ref, StrictMode, useImperativeHandle } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { ServerTreeSelect } from './fixtures/ssr-tree-select';

const items = [
  {
    value: 'workspace',
    label: 'Workspace',
    children: [
      { value: 'locked', label: 'Locked', disabled: true },
      {
        value: 'docs',
        label: 'Documents',
        children: [
          { value: 'read', label: '查看' },
          { value: 'edit', label: '编辑' },
        ],
      },
    ],
  },
  { value: 'team', label: 'Team' },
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
  assert.equal(dialog?.getAttribute('role'), 'dialog');
  assert.ok(dialog);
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
  assert.ok(item, `Missing tree item: ${label}`);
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

async function key(key: string, options?: KeyboardEventInit) {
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

test('keyboard opens the portal, skips disabled nodes and returns focus after committing a single choice', async () => {
  const log: (boolean | string)[] = [];
  await render(
    <TreeSelect
      label="Folder"
      items={items}
      placeholder="Choose"
      onOpenChange={(open) => log.push(open)}
      onValueChange={(value) => log.push(value)}
    />,
  );
  assert.equal(trigger().textContent, 'Choose');
  await act(async () => trigger().focus());
  assert.equal(await key('ArrowDown'), true);
  assert.ok(!host.contains(panel()) && !panel().hidden);
  assert.equal(document.activeElement, search());
  await key('ArrowDown', { isComposing: true });
  assert.equal(document.activeElement, search());
  await key('ArrowDown');
  assert.equal(document.activeElement, row('Workspace'));
  await key('ArrowRight');
  await act(async () => row('Locked').click());
  assert.deepEqual(log, [true]);
  await key('ArrowRight');
  assert.equal(document.activeElement, row('Documents'));
  await key('ArrowRight');
  await key('ArrowDown');
  assert.equal(document.activeElement, row('查看'));
  await key('Enter');
  assert.deepEqual(log, [true, 'read', false]);
  assert.equal(trigger().textContent, '查看');
  assert.equal(document.activeElement, trigger());
  assert.equal(trigger().getAttribute('aria-expanded'), 'false');
});

test('search reveals ancestors without overwriting expansion and commits from the full selection', async () => {
  const changes: string[][] = [];
  const expansions: string[][] = [];
  await render(
    <TreeSelect
      label="Permissions"
      items={items}
      multiple
      defaultOpen
      defaultValue={['team']}
      defaultExpanded={['workspace']}
      emptyText="No results"
      onExpandedChange={(next) => expansions.push(next)}
      onValueChange={(next) => changes.push(next)}
    />,
  );
  assert.equal(row('Documents').getAttribute('aria-expanded'), 'false');
  await edit('编辑');
  assert.deepEqual(rows(), [row('Workspace'), row('Documents'), row('编辑')]);
  assert.equal(row('编辑').getAttribute('aria-level'), '3');
  await act(async () => row('编辑').click());
  assert.deepEqual(changes, [['edit', 'team']]);
  assert.equal(trigger().getAttribute('aria-expanded'), 'true');
  await edit('missing');
  assert.equal(rows().length, 0);
  assert.ok(panel().textContent?.includes('No results'));
  await key('ArrowDown');
  assert.equal(document.activeElement, search());
  await edit('');
  assert.equal(row('Documents').getAttribute('aria-expanded'), 'false');
  assert.equal(row('Documents').getAttribute('aria-checked'), 'mixed');
  assert.equal(row('Team').getAttribute('aria-checked'), 'true');
  assert.deepEqual(expansions, []);
  await act(async () => row('Documents').click());
  assert.deepEqual(changes, [
    ['edit', 'team'],
    ['read', 'edit', 'team'],
  ]);
  assert.equal(row('Workspace').getAttribute('aria-checked'), 'true');
  assert.equal(row('Locked').getAttribute('aria-checked'), 'false');
  await edit('TEAM');
  assert.deepEqual(rows(), [row('Team')]);
  await key('Escape');
  assert.equal(document.activeElement, trigger());
  await act(async () => trigger().click());
  assert.equal(search().value, '');
  assert.equal(row('Documents').getAttribute('aria-checked'), 'true');
});

test('controlled selection, visibility and expansion can each be declined', async () => {
  const values: string[] = [];
  const opens: boolean[] = [];
  const expansions: string[][] = [];
  const view = (open: boolean, value: string, expanded: string[]) => (
    <TreeSelect
      label="Folder"
      items={items}
      open={open}
      value={value}
      expanded={expanded}
      onValueChange={(next) => values.push(next)}
      onOpenChange={(next) => opens.push(next)}
      onExpandedChange={(next) => expansions.push(next)}
    />
  );
  await render(view(false, 'team', []));
  await act(async () => trigger().click());
  assert.deepEqual(opens, [true]);
  assert.equal(trigger().getAttribute('aria-expanded'), 'false');
  await render(view(true, 'team', []));
  await key('ArrowDown');
  await key('ArrowRight');
  assert.deepEqual(expansions, [['workspace']]);
  assert.equal(row('Workspace').getAttribute('aria-expanded'), 'false');
  await edit('查看');
  await act(async () => row('查看').click());
  assert.deepEqual(values, ['read']);
  assert.deepEqual(opens, [true, false]);
  assert.equal(trigger().textContent, 'Team');
  assert.equal(search().value, '查看');
  assert.equal(row('查看').getAttribute('aria-selected'), 'false');
  await render(view(false, 'read', ['workspace', 'docs']));
  assert.equal(trigger().textContent, '查看');
  assert.equal(trigger().getAttribute('aria-expanded'), 'false');
});

test('disabled triggers cannot open and custom portal targets may arrive late or change', async () => {
  const opens: boolean[] = [];
  const view = (disabled: boolean, container: Element | null) => (
    <TreeSelect
      label="Directory"
      items={items}
      disabled={disabled}
      container={container}
      onOpenChange={(next) => opens.push(next)}
    />
  );
  await render(view(true, null));
  assert.equal(trigger().disabled, true);
  await act(async () => trigger().click());
  assert.deepEqual(opens, []);
  await render(view(false, null));
  await act(async () => trigger().click());
  assert.equal(document.querySelector('[role=dialog]'), null);
  const target = document.createElement('div');
  document.body.append(target);
  try {
    await render(view(false, target));
    assert.ok(target.contains(panel()));
    await edit('编辑');
    await render(view(false, document.body));
    assert.equal(target.childElementCount, 0);
    assert.equal(search().value, '编辑');
    assert.equal(document.activeElement, search());
    await act(async () => row('编辑').click());
    assert.equal(trigger().textContent, '编辑');
    assert.deepEqual(opens, [true, false]);
  } finally {
    target.remove();
  }
});

test('a filtered branch changes only matched leaves, including when the parent rejects a change', async () => {
  const changes: string[][] = [];
  const view = (value: string[]) => (
    <TreeSelect
      label="Permissions"
      items={items}
      multiple
      defaultOpen
      value={value}
      onValueChange={(next) => changes.push(next)}
      expanded={['workspace', 'docs']}
      onExpandedChange={() => assert.fail('Search changed saved expansion')}
    />
  );
  await render(view(['locked', 'read', 'team']));
  await edit('编辑');
  assert.equal(row('Documents').getAttribute('aria-checked'), 'false');
  await act(async () => row('Workspace').click());
  assert.deepEqual(changes, [['locked', 'read', 'edit', 'team']]);
  assert.equal(row('编辑').getAttribute('aria-checked'), 'false');
  await render(view(['locked', 'read', 'edit', 'team']));
  assert.equal(row('Documents').getAttribute('aria-checked'), 'true');
  await act(async () => row('Documents').click());
  assert.deepEqual(changes[1], ['locked', 'read', 'team']);
  await key('ArrowLeft');
  assert.equal(rows().length, 2);
  await key('ArrowRight');
  assert.equal(rows().length, 3);
  await edit('');
  assert.equal(rows().length, 6);
  assert.equal(row('Locked').getAttribute('aria-checked'), 'true');
});

test('composition keeps the existing results and reserves Escape and Enter for the IME', async () => {
  const values: string[] = [];
  await render(
    <TreeSelect
      label="Files"
      items={items}
      defaultOpen
      onValueChange={(next) => values.push(next)}
    />,
  );
  const input = search();
  await act(async () => {
    input.dispatchEvent(new window.CompositionEvent('compositionstart', { bubbles: true }));
  });
  await edit('编辑');
  assert.equal(rows().length, 2);
  await key('Escape');
  await key('Enter');
  assert.equal(document.activeElement, input);
  assert.deepEqual(values, []);
  await act(async () => {
    input.dispatchEvent(new window.CompositionEvent('compositionend', { bubbles: true }));
  });
  assert.equal(rows().length, 3);
  await key('ArrowUp');
  assert.equal(document.activeElement, row('编辑'));
  await key('Home');
  await key('ArrowUp');
  assert.equal(document.activeElement, input);
  await key('Enter');
  assert.deepEqual(values, ['edit']);
  assert.equal(document.activeElement, trigger());
});

test('Tab closes at the panel boundary, leaving default browser navigation available', async () => {
  await render(<TreeSelect label="Files" items={items} defaultOpen />);
  assert.equal(await key('Tab'), false);
  assert.equal(panel().hidden, false);
  await key('ArrowDown');
  assert.equal(await key('Tab'), false);
  assert.equal(panel().hidden, true);
  await act(async () => trigger().click());
  assert.equal(await key('Tab', { shiftKey: true }), false);
  assert.equal(panel().hidden, true);
  await act(async () => trigger().click());
  await edit('not found');
  await key('Tab');
  assert.equal(panel().hidden, true);
});

test('disabling an open picker clears the search without reopening or losing selected labels', async () => {
  const opens: boolean[] = [];
  const view = (disabled: boolean) => (
    <TreeSelect
      label="Files"
      items={items}
      multiple
      defaultValue={['docs']}
      disabled={disabled}
      onOpenChange={(next) => opens.push(next)}
    />
  );
  await render(view(false));
  await act(async () => trigger().click());
  await edit('查看');
  await render(view(true));
  assert.equal(panel().hidden, true);
  assert.equal(trigger().disabled, true);
  await render(view(false));
  assert.deepEqual(opens, [true, false]);
  assert.equal(panel().hidden, true);
  assert.equal(trigger().textContent, '查看、编辑');
  await act(async () => trigger().click());
  assert.equal(search().value, '');
});

function Parts({
  cancel,
  motion,
  button,
}: {
  cancel: boolean;
  motion?: string;
  button: Ref<HTMLButtonElement>;
}) {
  const picker = useTreeSelect({ items, multiple: true });
  return (
    <>
      <TreeSelectTrigger
        ref={button}
        picker={picker}
        label="Parts"
        onClick={(event) => {
          if (cancel) event.preventDefault();
        }}
        onKeyDown={(event) => {
          if (cancel) event.preventDefault();
        }}
      />
      <Portal>
        <TreeSelectContent
          picker={picker}
          label="Parts"
          {...(motion ? { 'data-ui-motion': motion } : {})}
        />
      </Portal>
      <StyledTreeSelect label="Other" items={items} data-ui-motion="none" />
    </>
  );
}

test('composed parts respect cancellation, forward refs and manage their own popup and motion', async () => {
  const ref = createRef<HTMLButtonElement>();
  await render(<Parts button={ref} cancel />);
  assert.equal(ref.current, trigger());
  assert.equal(trigger().dataset.uiMotion, 'colors');
  assert.equal(panel().dataset.uiMotion, 'panel-enter');
  await act(async () => {
    trigger().click();
    trigger().focus();
  });
  await key('ArrowDown');
  assert.equal(panel().hidden, true);
  await render(<Parts button={ref} cancel={false} motion="custom" />);
  await key('ArrowDown');
  assert.equal(panel().dataset.uiMotion, 'custom');
  await act(async () => row('Team').click());
  const done = panel().querySelector('button');
  assert.ok(done);
  await act(async () => done.click());
  assert.equal(trigger().textContent, 'Team');
  assert.equal(document.activeElement, trigger());
  const other = host.querySelector<HTMLButtonElement>('[aria-label="Other"]');
  assert.ok(other);
  await act(async () => other.click());
  assert.equal(panel().hidden, true);
  assert.equal(
    document.querySelector<HTMLElement>('[role=dialog]:not([hidden])')?.dataset.uiMotion,
    'none',
  );
  await render(null);
  assert.equal(ref.current, null);
});

function CustomPicker({ ref }: { ref: Ref<UseTreeSelectReturn> }) {
  const picker = useTreeSelect({
    items,
    multiple: true,
    defaultOpen: true,
    getItemText: (item) => item.value.toUpperCase(),
    filter: (item, query) => item.value.startsWith(query),
  });
  useImperativeHandle(ref, () => picker);
  return <output>{picker.summary}</output>;
}

test('standalone hook accepts a custom filter and reads the latest selection on consecutive actions', async () => {
  const ref = createRef<UseTreeSelectReturn>();
  await render(<CustomPicker ref={ref} />);
  await act(async () => ref.current?.setQuery('doc'));
  assert.deepEqual(
    ref.current?.tree.visibleItems.map((item) => item.value),
    ['workspace', 'docs', 'read', 'edit'],
  );
  await act(async () => {
    ref.current?.select('read');
    ref.current?.select('edit');
    ref.current?.select('missing');
  });
  assert.equal(host.textContent, 'READ、EDIT');
  await act(async () => ref.current?.popover.close());
  assert.equal(ref.current?.query, '');
  assert.deepEqual(ref.current?.value, ['read', 'edit']);
});

test('SSR exposes the selected label, hydration reuses the trigger and unmount removes the open portal', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-tree-select.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const original = trigger();
  assert.equal(original.textContent, 'Guide');
  assert.equal(host.querySelector('[role=dialog]'), null);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(
        host,
        <StrictMode>
          <ServerTreeSelect />
        </StrictMode>,
        {
          onRecoverableError: (error) => errors.push(error),
        },
      );
    });
    assert.equal(trigger(), original);
    assert.equal(document.activeElement, search());
    assert.equal(row('Guide').getAttribute('aria-selected'), 'true');
    await act(async () => row('Reference').click());
    assert.equal(original.textContent, 'Reference');
    assert.equal(document.activeElement, original);
    await act(async () => original.click());
    const dialog = panel();
    await act(async () => root?.unmount());
    root = undefined;
    assert.equal(dialog.isConnected, false);
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
  } finally {
    warnings.mockRestore();
  }
});
