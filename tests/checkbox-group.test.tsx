import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  CheckboxGroup,
  CheckboxGroupAll,
  CheckboxGroupItem,
  CheckboxGroupRoot,
  useCheckboxGroup,
} from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { CheckboxGroup as StyledGroup } from '../registry/ui/checkbox-group';
import { ServerCheckboxGroup } from './fixtures/ssr-checkbox-group';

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

test('all toggles enabled options once in item order and preserves locked selections', async () => {
  const changes: string[][] = [];
  const ref = createRef<HTMLFieldSetElement>();
  await render(
    <form>
      <CheckboxGroup
        items={items}
        legend="Letters"
        selectAllLabel="All"
        name="key"
        ref={ref}
        defaultValue={['c', 'b', 'c', 'unknown']}
        onValueChange={(v) => changes.push(v)}
      />
    </form>,
  );
  const group = ref.current;
  const form = host.querySelector('form');
  const [all, a, b, c] = host.querySelectorAll('input');
  assert.ok(group && form && all && a && b && c);
  assert.equal(group.querySelector('legend')?.textContent, 'Letters');
  assert.ok(all.indeterminate && b.checked && b.disabled && c.checked);
  assert.equal(all.name, '');
  assert.equal(all.hasAttribute('data-ui-motion'), false);
  const data = () => new window.FormData(form).getAll('key');
  assert.deepEqual(data(), ['c']);
  await act(async () => group.querySelector('label')?.click());
  assert.ok(all.checked && !all.indeterminate && a.checked);
  assert.deepEqual(data(), ['a', 'c']);
  assert.deepEqual(changes, [['a', 'b', 'c']]);
  await act(async () => all.click());
  assert.ok(!all.checked && !all.indeterminate && b.checked);
  assert.deepEqual(data(), []);
  await act(async () => b.click());
  await act(async () => a.click());
  assert.ok(all.indeterminate);
  assert.deepEqual(changes, [['a', 'b', 'c'], ['b'], ['a', 'b']]);
  await render(null);
  assert.equal(ref.current, null);
});

test('editing a callback array cannot change the committed selection', async () => {
  await render(
    <CheckboxGroup items={items} legend="Channels" onValueChange={(next) => next.pop()} />,
  );
  const first = host.querySelector('input');
  assert.ok(first);
  await act(async () => first.click());
  assert.ok(first.checked);
});

test('controlled requests can be refused and reset preserves the parent value', async () => {
  const changes: string[][] = [];
  const view = (value: string[]) => (
    <form>
      <CheckboxGroup
        items={items}
        legend="Choices"
        selectAllLabel="All"
        value={value}
        onValueChange={(v) => changes.push(v)}
      />
    </form>
  );
  await render(view(['a']));
  const [all, a, , c] = host.querySelectorAll('input');
  const form = host.querySelector('form');
  assert.ok(all && a && c && form);
  await act(async () => all.click());
  assert.ok(all.indeterminate && !all.checked && !c.checked);
  await act(async () => a.click());
  assert.ok(all.indeterminate && a.checked);
  await render(view(['c', 'a']));
  assert.ok(all.checked && !all.indeterminate && c.checked);
  await act(async () => form.reset());
  assert.ok(all.checked && a.checked && c.checked);
  assert.deepEqual(changes, [['a', 'c'], []]);
});

test('an external form can cancel or reset a group without notifying, including while disabled', async () => {
  const changes: string[][] = [];
  const view = (disabled: boolean, initial: string[]) => (
    <>
      <form id="target" />
      <CheckboxGroup
        legend="Choices"
        name="key"
        form="target"
        items={items}
        disabled={disabled}
        defaultValue={initial}
        onValueChange={(v) => changes.push(v)}
        selectAllLabel="All"
      />
    </>
  );
  await render(view(false, ['a']));
  const form = host.querySelector('form');
  const [all, a, , c] = host.querySelectorAll('input');
  assert.ok(form && all && a && c);
  await act(async () => all.click());
  assert.deepEqual(new window.FormData(form).getAll('key'), ['a', 'c']);
  form.addEventListener('reset', (e) => e.preventDefault(), { once: true });
  await act(async () => form.reset());
  assert.ok(all.checked && c.checked);
  await render(view(true, ['c']));
  assert.ok(all.disabled && a.disabled && c.disabled);
  await act(async () => form.reset());
  assert.ok(all.indeterminate && a.checked && !c.checked);
  assert.deepEqual([...new window.FormData(form)], []);
  assert.deepEqual(changes, [['a', 'c']]);
});

test('item changes prune stale local values and empty or fully locked groups cannot select all', async () => {
  const example = (options: typeof items) => (
    <CheckboxGroup
      items={options}
      defaultValue={['a']}
      legend="Options"
      selectAllLabel="All"
      onValueChange={() => assert.fail('item updates must be silent')}
    />
  );
  await render(example(items));
  const all = host.querySelector('input');
  assert.ok(all?.indeterminate);
  await render(example([...items].reverse()));
  assert.ok(all.indeterminate);
  await render(example(items.filter((item) => item.disabled)));
  assert.ok(all.disabled && !all.indeterminate && !all.checked);
  await render(example(items));
  assert.equal(host.querySelector(':checked'), null);
  await render(example([]));
  assert.ok(all.disabled && !all.checked);
  assert.throws(() => renderToString(example([...items, ...items])), /Duplicate checkbox value/);
});

function Parts({ log }: { log: string[][] }) {
  const group = useCheckboxGroup({ items, onValueChange: (values) => log.push(values) });
  return (
    <CheckboxGroupRoot group={group} legend="Custom">
      <CheckboxGroupAll
        group={group}
        aria-label="All"
        onClick={(event) => event.preventDefault()}
      />
      {items.map((item) => (
        <CheckboxGroupItem
          key={item.value}
          group={group}
          value={item.value}
          aria-label={item.label}
          onChange={(event) => {
            if (item.value === 'a') event.preventDefault();
          }}
        />
      ))}
    </CheckboxGroupRoot>
  );
}

test('separate parts respect canceled events and do not affect a neighboring group', async () => {
  const log: string[][] = [];
  await render(
    <>
      <Parts log={log} />
      <CheckboxGroup legend="Other" items={items} selectAllLabel="All" />
    </>,
  );
  const [all, a, , c, other] = host.querySelectorAll('input');
  assert.ok(all && a && c && other);
  await act(async () => all.click());
  await act(async () => a.click());
  assert.deepEqual(log, []);
  await act(async () => c.click());
  assert.ok(all.indeterminate && !other.indeterminate && !other.checked);
  assert.deepEqual(log, [['c']]);
});

function Actions({ log }: { log: string[][] }) {
  const group = useCheckboxGroup({ items, defaultValue: ['c'], onValueChange: (v) => log.push(v) });
  return (
    <button
      type="button"
      onClick={() => {
        group.toggle('missing');
        group.setChecked('b', true);
        group.setChecked('c', true);
        group.toggle('a');
        group.selectAll();
        group.clearAll();
        group.clearAll();
        group.toggle('c');
        group.reset();
      }}
    >
      {group.value.join(',')}
    </button>
  );
}

test('hook actions use the latest selection and skip disabled, unknown and equal requests', async () => {
  const log: string[][] = [];
  await render(<Actions log={log} />);
  await act(async () => host.querySelector('button')?.click());
  assert.deepEqual(log, [['a', 'c'], [], ['c']]);
  assert.equal(host.textContent, 'c');
});

test('SSR and hydration preserve labels, input nodes, mixed state and native submission', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-checkbox-group.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const [all, a, c] = host.querySelectorAll('input');
  const form = host.querySelector('form');
  assert.ok(all && a && c && form);
  assert.ok(all.hasAttribute('data-indeterminate') && !all.indeterminate);
  assert.equal(all.dataset.uiMotion, 'colors');
  assert.equal(a.labels?.[0]?.htmlFor, a.id);
  assert.deepEqual(new window.FormData(form).getAll('channel'), ['c']);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerCheckboxGroup />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.ok(host.contains(all) && host.contains(a) && host.contains(c) && all.indeterminate);
    await act(async () => all.click());
    assert.deepEqual(new window.FormData(form).getAll('channel'), ['a', 'c']);
    await act(async () => form.reset());
    assert.ok(all.indeterminate && !a.checked && c.checked);
  } finally {
    warnings.mockRestore();
  }
  for (const motion of ['none', 'custom']) {
    await render(
      <StyledGroup items={items} legend="Options" inputProps={{ 'data-ui-motion': motion }} />,
    );
    assert.equal(host.querySelector('input')?.dataset.uiMotion, motion);
  }
});
