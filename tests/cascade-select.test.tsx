import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  CascadeSelect,
  CascadeSelectRoot,
  Select,
  useCascadeSelect,
} from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { CascadeSelect as StyledCascadeSelect } from '../registry/ui/cascade-select';
import { ServerCascadeSelect } from './fixtures/ssr-cascade-select';

const items = [
  {
    value: 'east',
    label: 'East',
    children: [
      {
        value: 'city',
        label: 'Alpha',
        children: [
          { value: 'old', label: 'Old' },
          { value: 'closed', label: 'Closed', disabled: true },
          { value: 'new', label: 'New' },
        ],
      },
    ],
  },
  { value: 'closed', label: 'Closed', disabled: true },
  { value: 'west', label: 'West', children: [{ value: 'city', label: 'Beta' }] },
] as const;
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

function triggers() {
  return Array.from(host.querySelectorAll<HTMLButtonElement>('[role=combobox]'));
}

const texts = () => triggers().map((node) => node.textContent);

async function key(key: string) {
  await act(async () => {
    document.activeElement?.dispatchEvent(
      new window.KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true,
      }),
    );
  });
}

function trigger() {
  const button = host.querySelector<HTMLButtonElement>('button[aria-haspopup="dialog"]');
  assert.ok(button);
  return button;
}

function panel() {
  const node = document.getElementById(trigger().getAttribute('aria-controls') ?? '');
  assert.ok(node);
  return node;
}

function row(text: string) {
  const item = Array.from(panel().querySelectorAll<HTMLElement>('[role=treeitem]')).find((node) =>
    node.textContent?.includes(text),
  );
  assert.ok(item, text);
  return item;
}

for (const mode of ['tree', 'menu'] as const) {
  test(`${mode} uses one trigger, only commits leaves and resets the external form`, async () => {
    const changes: string[][] = [];
    const ref = createRef<HTMLFieldSetElement>();
    const view = (disabled = false) => (
      <>
        <form id="order" />
        <CascadeSelect
          aria-label="Location"
          ref={ref}
          mode={mode}
          items={items}
          defaultValue={['east', 'city', 'old']}
          onValueChange={(path) => changes.push(path)}
          name="place"
          form="order"
          disabled={disabled}
        />
      </>
    );
    await render(view());
    const form = host.querySelector('form');
    assert.ok(form && ref.current?.form === form);
    assert.equal(host.querySelectorAll('button[aria-haspopup]').length, 1);
    const data = () => new window.FormData(form).getAll('place');
    assert.deepEqual(data(), ['east', 'city', 'old']);
    await act(async () => trigger().click());
    assert.equal(document.activeElement, panel().querySelector('input'));
    assert.equal(panel().querySelectorAll('[data-column]').length, mode === 'tree' ? 0 : 3);
    assert.equal(row('Old').getAttribute('aria-level'), '3');
    await act(async () => row('Closed').click());
    if (mode === 'tree') {
      await act(async () => row('East').click());
      assert.equal(row('East').getAttribute('aria-expanded'), 'false');
      assert.ok(!panel().textContent?.includes('Alpha'));
    }
    await act(async () => row('West').click());
    assert.deepEqual(changes, []);
    assert.deepEqual(data(), ['east', 'city', 'old']);
    assert.equal(panel().hidden, false);
    await act(async () => row('Beta').click());
    assert.deepEqual(data(), ['west', 'city']);
    assert.equal(trigger().textContent, 'West / Beta');
    assert.equal(document.activeElement, trigger());
    assert.ok(panel().hidden);
    form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
    await act(async () => form.reset());
    assert.deepEqual(data(), ['west', 'city']);
    await act(async () => form.reset());
    assert.deepEqual(data(), ['east', 'city', 'old']);
    assert.deepEqual(changes, [['west', 'city']]);
    await render(view(true));
    assert.ok(trigger().disabled);
    assert.deepEqual(data(), []);
  });
}

test('tree and column keyboard navigation share the selected path across layout switches', async () => {
  const changes: string[][] = [];
  const view = (mode: 'menu' | 'tree') => (
    <CascadeSelect
      aria-label="Location"
      mode={mode}
      items={items}
      onValueChange={(path) => changes.push(path)}
    />
  );
  await render(view('tree'));
  const button = trigger();
  await act(async () => button.click());
  await key('ArrowDown');
  await key('Enter');
  await key('ArrowDown');
  assert.equal(document.activeElement, row('Alpha'));
  await key('ArrowRight');
  await key('ArrowDown');
  await key('ArrowDown');
  assert.equal(document.activeElement, row('New'));
  await key('Enter');
  await render(view('menu'));
  assert.equal(trigger(), button);
  assert.equal(trigger().textContent, 'East / Alpha / New');
  await act(async () => button.click());
  assert.equal(panel().querySelectorAll('[data-column]').length, 3);
  await key('ArrowUp');
  await key('ArrowRight');
  assert.equal(document.activeElement, row('Beta'));
  await key('Enter');
  assert.deepEqual(changes, [
    ['east', 'city', 'new'],
    ['west', 'city'],
  ]);
  await render(view('tree'));
  assert.equal(button.textContent, 'West / Beta');
});

test('controlled rejection preserves selection after a tree search and closes the panel', async () => {
  const requests: string[][] = [];
  await render(
    <CascadeSelect
      aria-label="Location"
      mode="tree"
      items={items}
      value={['west', 'city']}
      onValueChange={(path) => requests.push(path)}
    />,
  );
  await act(async () => trigger().click());
  const input = panel().querySelector('input');
  const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
  assert.ok(input && set);
  await act(async () => {
    set.call(input, 'east new');
    input.dispatchEvent(new window.InputEvent('input', { bubbles: true }));
  });
  assert.equal(row('New').textContent, 'East / Alpha / New');
  await key('Enter');
  assert.deepEqual(requests, [['east', 'city', 'new']]);
  assert.equal(trigger().textContent, 'West / Beta');
  assert.ok(panel().hidden);
});

test('removed and disabled branches never submit incomplete or stale selections', async () => {
  const view = (options: readonly (typeof items)[number][]) => (
    <CascadeSelect
      aria-label="Location"
      items={options}
      name="place"
      defaultValue={['east', 'city', 'new']}
      onValueChange={() => assert.fail()}
    />
  );
  await render(view(items));
  await render(view([items[2]]));
  await render(view(items));
  assert.equal(trigger().textContent, '请选择');
  assert.equal(host.querySelector('input'), null);
  await render(view([]));
  assert.equal(trigger().disabled, true);
  await render(
    <CascadeSelect
      key="disabled"
      aria-label="Location"
      items={items}
      defaultValue={['east', 'city', 'closed']}
    />,
  );
  assert.equal(trigger().textContent, '请选择');
});

function Actions({ requests }: { requests: string[][] }) {
  const cascade = useCascadeSelect({
    items,
    onValueChange(path) {
      requests.push([...path]);
      path.length = 0;
    },
  });
  return (
    <button
      type="button"
      onClick={() => {
        cascade.choose(1, 'city');
        cascade.choose(0, 'closed');
        cascade.choose(0, 'east');
        cascade.choose(1, 'city');
        cascade.choose(2, 'closed');
        cascade.choose(2, 'new');
        cascade.choose(0, 'east');
        cascade.choose(0, 'west');
        cascade.choose(2, 'old');
        cascade.choose(1, 'city');
      }}
    >
      {cascade.complete && cascade.value.join('/')}
    </button>
  );
}

test('hook reads live paths, ignores invalid levels and isolates callback mutations', async () => {
  const requests: string[][] = [];
  await render(<Actions requests={requests} />);
  await act(async () => host.querySelector('button')?.click());
  assert.deepEqual(requests, [
    ['east'],
    ['east', 'city'],
    ['east', 'city', 'new'],
    ['west'],
    ['west', 'city'],
  ]);
  assert.equal(host.textContent, 'west/city');
});

function Parts() {
  const cascade = useCascadeSelect({ items, defaultValue: ['east'] });
  return (
    <form>
      <CascadeSelectRoot cascade={cascade} aria-label="Location">
        <Select
          aria-label="Region"
          {...cascade.getLevelProps(0)}
          onClick={(event) => event.preventDefault()}
          onValueChange={(key) => cascade.choose(0, key)}
        />
        <section>
          <Select
            aria-label="City"
            {...cascade.getLevelProps(1)}
            onValueChange={(key) => cascade.choose(1, key)}
          />
        </section>
      </CascadeSelectRoot>
    </form>
  );
}

test('independent Select parts support custom layouts, cancellation and isolated fieldset reset', async () => {
  await render(
    <>
      <Parts />
      <Parts />
    </>,
  );
  await act(async () => triggers()[0]?.click());
  assert.equal(triggers()[0]?.getAttribute('aria-expanded'), 'false');
  for (const index of [1, 3]) {
    await act(async () => triggers()[index]?.click());
    await key('Enter');
  }
  await act(async () => host.querySelector('form')?.reset());
  assert.deepEqual(texts(), ['East', '请选择', 'East', 'Alpha']);
});

test('SSR hydrates the selected path in place, then handles keys and motion overrides', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-cascade-select.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const button = trigger();
  assert.equal(button.textContent, 'East / Alpha');
  assert.equal(document.getElementById(button.getAttribute('aria-controls') ?? ''), null);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerCascadeSelect />, {
        onRecoverableError: (e) => errors.push(e),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.equal(trigger(), button);
    await act(async () => button.click());
    await act(async () => row('Beta').click());
    assert.equal(button.textContent, 'East / Beta');
    assert.equal(panel().getAttribute('data-ui-motion'), 'panel-enter');
  } finally {
    warnings.mockRestore();
  }
  for (const motion of ['none', 'custom']) {
    await render(
      <StyledCascadeSelect
        aria-label="Address"
        items={items}
        contentProps={{ 'data-ui-motion': motion }}
      />,
    );
    assert.equal(panel().dataset.uiMotion, motion);
  }
  const dialog = panel();
  await render(null);
  assert.equal(dialog.isConnected, false);
});

function clearButton() {
  return host.querySelector<HTMLButtonElement>('button[aria-label="清空选择"]');
}

async function check(text: string) {
  const checkbox = row(text).querySelector<HTMLElement>('[data-tree-check]');
  assert.ok(checkbox);
  await act(async () => checkbox.click());
}

const oldPath = ['east', 'city', 'old'];
const newPath = ['east', 'city', 'new'];
const westPath = ['west', 'city'];

for (const mode of ['menu', 'tree'] as const) {
  test(`${mode} cascades checks, ignores disabled leaves, clears once and resets complete paths`, async () => {
    const changes: string[][][] = [];
    await render(
      <>
        <form id="scope" />
        <CascadeSelect
          aria-label="Scope"
          mode={mode}
          items={items}
          multiple
          name="place"
          form="scope"
          defaultValue={[oldPath, westPath]}
          onValueChange={(paths) => changes.push(paths)}
        />
      </>,
    );
    const form = host.querySelector('form');
    assert.ok(form);
    const data = () =>
      new window.FormData(form).getAll('place').map((field) => JSON.parse(String(field)));
    assert.deepEqual(data(), [oldPath, westPath]);
    await act(async () => trigger().click());
    const state = (text: string) => row(text).getAttribute('aria-checked');
    assert.equal(
      panel().querySelector('[role=tree]')?.getAttribute('aria-multiselectable'),
      'true',
    );
    assert.equal(state('East'), 'mixed');
    assert.equal(state('Alpha'), 'mixed');
    assert.equal(state('West'), 'true');
    assert.equal(row('East').querySelector('[data-tree-check]')?.textContent, '−');
    await check('East');
    assert.equal(state('East'), 'true');
    assert.equal(state('Alpha'), 'true');
    assert.equal(state('New'), 'true');
    assert.equal(state('Closed'), 'false');
    assert.deepEqual(data(), [oldPath, newPath, westPath]);
    await check('Old');
    assert.equal(state('Alpha'), 'mixed');
    assert.equal(state('East'), 'mixed');
    await act(async () => row('Alpha').focus());
    await key(' ');
    assert.equal(state('East'), 'true');
    await key(' ');
    assert.equal(state('East'), 'false');
    assert.equal(state('West'), 'true');
    assert.deepEqual(data(), [westPath]);
    assert.equal(panel().hidden, false);
    await act(async () => clearButton()?.click());
    assert.equal(clearButton(), null);
    assert.equal(trigger().textContent, '请选择');
    assert.equal(document.activeElement, trigger());
    assert.ok(panel().hidden);
    assert.deepEqual(data(), []);
    await act(async () => form.reset());
    assert.deepEqual(data(), [oldPath, westPath]);
    assert.deepEqual(changes, [
      [oldPath, newPath, westPath],
      [newPath, westPath],
      [oldPath, newPath, westPath],
      [westPath],
      [],
    ]);
  });

  test(`${mode} clears a single selection and respects the clearable flag`, async () => {
    const changes: string[][] = [];
    const view = (clearable: boolean) => (
      <CascadeSelect
        aria-label="Location"
        items={items}
        mode={mode}
        clearable={clearable}
        defaultValue={oldPath}
        onValueChange={(path) => changes.push(path)}
      />
    );
    await render(view(false));
    assert.equal(clearButton(), null);
    await render(view(true));
    const clear = clearButton();
    assert.ok(clear && clear.type === 'button');
    await act(async () => clear.click());
    assert.equal(trigger().textContent, '请选择');
    assert.equal(clearButton(), null);
    assert.deepEqual(changes, [[]]);
  });

  test(`${mode} distinguishes browsing branches from toggling them and honors controlled rejection`, async () => {
    const requests: string[][][] = [];
    const view = (disabled: boolean) => (
      <CascadeSelect
        aria-label="Scope"
        items={items}
        mode={mode}
        multiple
        disabled={disabled}
        value={[westPath]}
        onValueChange={(paths) => requests.push(paths)}
      />
    );
    await render(view(false));
    await act(async () => trigger().click());
    await act(async () => row('East').click());
    assert.equal(row('East').getAttribute('aria-expanded'), 'true');
    assert.deepEqual(requests, []);
    await check('East');
    assert.equal(row('East').getAttribute('aria-checked'), 'false');
    await act(async () => clearButton()?.click());
    assert.deepEqual(requests, [[oldPath, newPath, westPath], []]);
    assert.equal(trigger().textContent, 'West / Beta');
    assert.ok(clearButton());
    await render(view(true));
    assert.ok(trigger().disabled);
    assert.equal(clearButton(), null);
  });
}

test('layout changes retain partial checks and clearing a search result clears hidden selections too', async () => {
  const changes: string[][][] = [];
  const view = (mode: 'menu' | 'tree') => (
    <CascadeSelect
      aria-label="Scope"
      items={items}
      mode={mode}
      multiple
      defaultValue={[['east']]}
      onValueChange={(paths) => changes.push(paths)}
    />
  );
  await render(view('tree'));
  await act(async () => trigger().click());
  await check('New');
  await key('Escape');
  await render(view('menu'));
  await act(async () => trigger().click());
  assert.equal(row('East').getAttribute('aria-checked'), 'mixed');
  const input = panel().querySelector('input');
  const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
  assert.ok(input && set);
  await act(async () => {
    set.call(input, 'Beta');
    input.dispatchEvent(new window.InputEvent('input', { bubbles: true }));
  });
  await check('Beta');
  assert.equal(trigger().textContent, '已选 2 项');
  assert.ok(!panel().textContent?.includes('Old'));
  await act(async () => clearButton()?.click());
  assert.deepEqual(changes, [[oldPath], [oldPath, westPath], []]);
});

test('explicit disabled leaves stay out of form data and clearing removes every path', async () => {
  const changes: string[][][] = [];
  await render(
    <form>
      <CascadeSelect
        aria-label="Location"
        multiple
        name="place"
        clearLabel="Remove all"
        items={items}
        defaultValue={[['east', 'city', 'closed'], oldPath]}
        onValueChange={(paths) => changes.push(paths)}
      />
    </form>,
  );
  const form = host.querySelector('form');
  const clear = host.querySelector<HTMLButtonElement>('button[aria-label="Remove all"]');
  assert.ok(form && clear);
  assert.deepEqual(new window.FormData(form).getAll('place'), [JSON.stringify(oldPath)]);
  await act(async () => clear.click());
  assert.deepEqual(new window.FormData(form).getAll('place'), []);
  assert.deepEqual(changes, [[]]);
});
