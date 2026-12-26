import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  Tree,
  TreeItem,
  type TreeNode,
  TreeRoot,
  type UseTreeReturn,
  useTree,
} from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, type Ref, StrictMode, useImperativeHandle } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import {
  TreeItem as StyledItem,
  TreeRoot as StyledRoot,
  Tree as StyledTree,
} from '../registry/ui/tree';
import { ServerTree } from './fixtures/ssr-tree';

const items: TreeNode[] = [
  {
    value: 'root',
    label: 'Folder',
    children: [
      { value: 'locked', label: 'Locked', disabled: true },
      {
        value: 'docs',
        label: 'Documents',
        children: [
          { value: 'read', label: 'Read' },
          { value: 'write', label: 'Write' },
        ],
      },
      { value: 'other', label: 'Other', children: [] },
      {
        value: 'archive',
        label: 'Archive',
        disabled: true,
        children: [{ value: 'legacy', label: 'Legacy' }],
      },
    ],
  },
  { value: 'end', label: 'End' },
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

function rows(container: Element = host) {
  return Array.from(container.querySelectorAll<HTMLDivElement>('[role="treeitem"]'));
}

function row(label: string, container: Element = host) {
  const found = rows(container).find((item) => item.lastChild?.textContent === label);
  assert.ok(found, `Missing tree item: ${label}`);
  return found;
}

function toggle(label: string) {
  const element = row(label).querySelector<HTMLElement>('[data-tree-toggle]');
  assert.ok(element);
  return act(async () => element.click());
}

async function key(element: HTMLElement, key: string, modifiers?: KeyboardEventInit) {
  const event = new window.KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...modifiers,
  });
  await act(async () => {
    element.dispatchEvent(event);
  });
  return event.defaultPrevented;
}

function focused(label: string) {
  assert.equal(document.activeElement, row(label));
  assert.deepEqual(
    rows().filter((node) => node.tabIndex === 0),
    [row(label)],
  );
}

test('single selection and expansion are independent, preserve hidden rows and describe hierarchy', async () => {
  const selected: string[] = [];
  const expanded: string[][] = [];
  const ref = createRef<HTMLDivElement>();
  await render(
    <Tree
      ref={ref}
      aria-label="Files"
      items={items}
      defaultValue="read"
      defaultExpanded={['docs', 'end', 'missing']}
      onValueChange={(key) => selected.push(key)}
      onExpandedChange={(next) => expanded.push(next)}
    />,
  );
  assert.equal(ref.current?.getAttribute('role'), 'tree');
  assert.equal(ref.current?.getAttribute('aria-multiselectable'), 'false');
  assert.equal(rows().length, 2);
  assert.equal(row('Folder').getAttribute('aria-expanded'), 'false');
  assert.equal(row('End').hasAttribute('aria-expanded'), false);
  await toggle('Folder');
  assert.deepEqual(expanded, [['root', 'docs']]);
  assert.deepEqual(selected, []);
  focused('Folder');
  const docs = row('Documents');
  assert.equal(docs.getAttribute('aria-level'), '2');
  assert.equal(docs.getAttribute('aria-posinset'), '2');
  assert.equal(docs.getAttribute('aria-setsize'), '4');
  assert.equal(row('Read').getAttribute('aria-selected'), 'true');
  assert.equal(row('Read').getAttribute('aria-level'), '3');
  assert.equal(row('Read').hasAttribute('aria-checked'), false);
  assert.equal(row('Other').hasAttribute('aria-expanded'), false);
  await act(async () => {
    docs.click();
    docs.click();
  });
  assert.equal(docs.getAttribute('aria-expanded'), 'true');
  assert.equal(docs.getAttribute('aria-selected'), 'true');
  assert.equal(row('Read').getAttribute('aria-selected'), 'false');
  await toggle('Folder');
  assert.equal(rows().length, 2);
  await toggle('Folder');
  assert.equal(row('Documents').getAttribute('aria-selected'), 'true');
  assert.deepEqual(expanded, [['root', 'docs'], ['docs'], ['root', 'docs']]);
  assert.deepEqual(selected, ['docs']);
});

test('multiple selection cascades once in tree order and derives mixed parents even when collapsed', async () => {
  const changes: string[][] = [];
  await render(
    <Tree
      aria-label="Files"
      items={items}
      multiple
      defaultExpanded={['root', 'archive']}
      defaultValue={['end', 'read', 'locked', 'legacy', 'read', 'missing']}
      onValueChange={(next) => {
        changes.push([...next]);
        next.length = 0;
      }}
    />,
  );
  const checked = (label: string) => row(label).getAttribute('aria-checked');
  assert.equal(host.firstElementChild?.getAttribute('aria-multiselectable'), 'true');
  assert.equal(checked('Folder'), 'mixed');
  assert.equal(checked('Documents'), 'mixed');
  assert.equal(row('Folder').hasAttribute('aria-selected'), false);
  assert.equal(row('Legacy').getAttribute('aria-disabled'), 'true');
  await act(async () => {
    row('Locked').click();
    row('Legacy').click();
  });
  await toggle('Archive');
  assert.equal(checked('Legacy'), 'true');
  assert.deepEqual(changes, []);
  await act(async () => row('Folder').click());
  assert.equal(checked('Folder'), 'true');
  assert.equal(checked('Documents'), 'true');
  assert.deepEqual(changes, [['locked', 'read', 'write', 'other', 'legacy', 'end']]);
  await act(async () => row('Documents').click());
  assert.equal(checked('Folder'), 'mixed');
  assert.equal(checked('Documents'), 'false');
  await toggle('Documents');
  await key(row('Read'), ' ');
  assert.equal(checked('Documents'), 'mixed');
  await toggle('Folder');
  await key(row('Folder'), 'Enter');
  await key(row('Folder'), ' ');
  assert.equal(checked('Folder'), 'false');
  assert.deepEqual(changes.slice(1), [
    ['locked', 'other', 'legacy', 'end'],
    ['locked', 'read', 'other', 'legacy', 'end'],
    ['locked', 'read', 'write', 'other', 'legacy', 'end'],
    ['locked', 'legacy', 'end'],
  ]);
});

test('controlled parents may decline either request and pass branches as selection shorthand', async () => {
  const changes: string[][] = [];
  const opens: string[][] = [];
  const view = (value: string[], expanded: string[]) => (
    <Tree
      aria-label="Files"
      items={items}
      multiple
      value={value}
      expanded={expanded}
      onValueChange={(next) => changes.push(next)}
      onExpandedChange={(next) => opens.push(next)}
    />
  );
  await render(view(['docs'], ['root']));
  await toggle('Documents');
  await act(async () => row('Documents').click());
  await act(async () => row('Other').click());
  assert.deepEqual(opens, [['root', 'docs']]);
  assert.deepEqual(changes, [[], ['read', 'write', 'other']]);
  assert.equal(row('Documents').getAttribute('aria-expanded'), 'false');
  assert.equal(row('Documents').getAttribute('aria-checked'), 'true');
  assert.equal(row('Other').getAttribute('aria-checked'), 'false');
  await render(view(['root'], ['root', 'docs']));
  assert.equal(row('Write').getAttribute('aria-checked'), 'true');
  assert.equal(row('Locked').getAttribute('aria-checked'), 'false');
  assert.equal(row('Folder').getAttribute('aria-checked'), 'true');
  assert.equal(changes.length, 2);
});

test('a controlled single choice does not prevent local expansion, including with a null value', async () => {
  const changes: string[] = [];
  const view = (value: string | null) => (
    <Tree
      aria-label="Files"
      items={items}
      value={value}
      onValueChange={(next) => changes.push(next)}
    />
  );
  await render(view(null));
  await toggle('Folder');
  await act(async () => row('Documents').click());
  assert.deepEqual(changes, ['docs']);
  assert.equal(host.querySelector('[aria-selected=true]'), null);
  await render(view('docs'));
  await key(row('Documents'), 'Enter');
  assert.equal(row('Documents').getAttribute('aria-selected'), 'true');
  assert.deepEqual(changes, ['docs']);
});

test('arrow keys follow visible enabled rows, Home and End stop at boundaries and selection is explicit', async () => {
  const changes: string[] = [];
  await render(
    <Tree
      aria-label="Files"
      items={items}
      defaultValue="end"
      onValueChange={(next) => changes.push(next)}
    />,
  );
  assert.equal(row('End').tabIndex, 0);
  await act(async () => row('End').focus());
  await key(row('End'), 'Home');
  focused('Folder');
  await key(row('Folder'), 'ArrowRight');
  focused('Folder');
  await key(row('Folder'), 'ArrowRight');
  focused('Documents');
  await key(row('Documents'), 'ArrowDown');
  focused('Other');
  await key(row('Other'), 'ArrowUp');
  await key(row('Documents'), 'ArrowRight');
  await key(row('Documents'), 'ArrowRight');
  focused('Read');
  await key(row('Read'), 'ArrowDown');
  focused('Write');
  await key(row('Write'), 'ArrowLeft');
  focused('Documents');
  await key(row('Documents'), 'ArrowLeft');
  assert.equal(row('Documents').getAttribute('aria-expanded'), 'false');
  await key(row('Documents'), 'ArrowLeft');
  focused('Folder');
  await key(row('Folder'), 'End');
  assert.equal(await key(row('End'), 'ArrowDown'), true);
  focused('End');
  assert.deepEqual(changes, []);
  await key(row('End'), 'ArrowUp');
  await key(row('Other'), ' ');
  assert.deepEqual(changes, ['other']);
  assert.equal(row('Other').getAttribute('aria-selected'), 'true');
});

test('controlled collapse and disabling move active focus before paint without stealing outside focus', async () => {
  const view = (expanded: string[], disableRead = false) => (
    <>
      <button type="button">Outside</button>
      <Tree
        aria-label="Files"
        items={[
          {
            value: 'root',
            label: 'Folder',
            children: [
              {
                value: 'docs',
                label: 'Documents',
                children: [{ value: 'read', label: 'Read', disabled: disableRead }],
              },
            ],
          },
        ]}
        expanded={expanded}
        onExpandedChange={() => {}}
      />
    </>
  );
  await render(view(['root', 'docs']));
  await act(async () => row('Read').focus());
  focused('Read');
  await render(view(['root']));
  focused('Documents');
  await render(view(['root', 'docs']));
  await act(async () => row('Read').focus());
  await render(view(['root', 'docs'], true));
  focused('Documents');
  await render(view([]));
  focused('Folder');
  await render(view(['root', 'docs']));
  await act(async () => row('Read').focus());
  const outside = host.querySelector('button');
  assert.ok(outside);
  await act(async () => outside.focus());
  await render(view([]));
  assert.equal(document.activeElement, outside);
  assert.equal(row('Folder').tabIndex, 0);
});

test('disabled trees, unselectable descendants and empty data have no spurious changes', async () => {
  const changes: string[][] = [];
  const view = (disabled: boolean, data: TreeNode[]) => (
    <Tree
      aria-label="Files"
      disabled={disabled}
      items={data}
      multiple
      onValueChange={(next) => changes.push(next)}
      onExpandedChange={(next) => changes.push(next)}
    />
  );
  await render(view(true, items));
  assert.equal(
    rows().some((node) => node.tabIndex === 0),
    false,
  );
  await toggle('Folder');
  await act(async () => row('End').click());
  assert.equal(await key(row('Folder'), 'ArrowRight'), false);
  await render(
    view(false, [
      {
        value: 'root',
        label: 'Folder',
        children: [{ value: 'locked', label: 'Locked', disabled: true }],
      },
    ]),
  );
  await act(async () => row('Folder').click());
  assert.equal(row('Folder').getAttribute('aria-checked'), 'false');
  assert.deepEqual(changes, []);
  await toggle('Folder');
  assert.equal(row('Locked').tabIndex, -1);
  assert.deepEqual(changes, [['root']]);
  await render(view(false, []));
  assert.equal(rows().length, 0);
  assert.equal(host.firstElementChild?.getAttribute('role'), 'tree');
});

function Parts({ cancel, ref }: { cancel: boolean; ref: Ref<HTMLDivElement> }) {
  const tree = useTree({ items, multiple: true });
  return (
    <TreeRoot tree={tree} aria-label="Custom" dir="rtl">
      {tree.visibleItems.map((item) => (
        <TreeItem
          key={item.value}
          value={item.value}
          tree={tree}
          ref={item.value === 'root' ? ref : null}
          onClick={(event) => {
            if (cancel) event.preventDefault();
          }}
          onKeyDown={(event) => {
            if (cancel) event.preventDefault();
          }}
        >
          {item.label}
        </TreeItem>
      ))}
    </TreeRoot>
  );
}

test('public parts handle cancellation, RTL, modifier keys, refs and independent trees', async () => {
  const ref = createRef<HTMLDivElement>();
  const view = (cancel: boolean) => (
    <>
      <Parts cancel={cancel} ref={ref} />
      <Tree aria-label="Other" items={items} />
    </>
  );
  await render(view(true));
  const folder = row('Folder');
  assert.equal(ref.current, folder);
  await act(async () => folder.click());
  await toggle('Folder');
  await key(folder, 'ArrowLeft');
  assert.equal(folder.getAttribute('aria-expanded'), 'false');
  assert.equal(folder.getAttribute('aria-checked'), 'false');
  await render(view(false));
  for (const modifier of [
    { altKey: true },
    { ctrlKey: true },
    { metaKey: true },
    { shiftKey: true },
    { isComposing: true },
  ]) {
    assert.equal(await key(folder, 'ArrowLeft', modifier), false);
  }
  assert.equal(await key(folder, 'Tab'), false);
  await key(folder, ' ', { repeat: true });
  assert.equal(folder.getAttribute('aria-checked'), 'false');
  await key(folder, 'ArrowLeft');
  await key(folder, 'ArrowLeft');
  assert.equal(document.activeElement, row('Documents'));
  await key(row('Documents'), 'ArrowRight');
  assert.equal(document.activeElement, folder);
  assert.equal(row('Folder', host.children[1] as Element).getAttribute('aria-expanded'), 'false');
  await render(null);
  assert.equal(ref.current, null);
});

function Custom({
  data,
  values,
  opens,
  ref,
}: {
  data: TreeNode[];
  values: string[][];
  opens: string[][];
  ref: Ref<UseTreeReturn>;
}) {
  const tree = useTree({
    items: data,
    multiple: true,
    defaultValue: ['docs'],
    defaultExpanded: ['docs'],
    onValueChange: (next) => values.push(next),
    onExpandedChange: (next) => {
      opens.push([...next]);
      next.reverse();
    },
  });
  useImperativeHandle(ref, () => tree);
  return <output>{tree.visibleItems.map((item) => item.value).join(',')}</output>;
}

test('hook actions use the latest local fields, normalize keys and prune removed data silently', async () => {
  const ref = createRef<UseTreeReturn>();
  const api = () => {
    assert.ok(ref.current);
    return ref.current;
  };
  const view = (data: TreeNode[]) => <Custom data={data} ref={ref} values={values} opens={opens} />;
  const values: string[][] = [];
  const opens: string[][] = [];
  await render(view(items));
  assert.deepEqual(api().value, ['read', 'write']);
  await act(async () => {
    api().select('missing');
    api().select('locked');
    api().select('other');
    api().select('docs');
    api().select('write');
    api().toggleExpanded('end');
    api().expand('root');
    api().expand('root');
    api().collapse('docs');
    api().toggleExpanded('docs');
    api().expand('archive');
  });
  assert.deepEqual(values, [['read', 'write', 'other'], ['other'], ['write', 'other']]);
  assert.deepEqual(opens, [['root', 'docs'], ['root'], ['root', 'docs']]);
  assert.equal(api().getChecked('root'), 'indeterminate');
  assert.equal(api().getChecked('docs'), 'indeterminate');
  assert.equal(api().isExpanded('docs'), true);
  assert.equal(api().getItemAttributes('write')['aria-checked'], true);
  assert.equal(host.textContent, 'root,locked,docs,read,write,other,archive,end');
  await render(view([]));
  await render(view(items));
  assert.deepEqual(api().value, []);
  assert.deepEqual(api().expanded, []);
  assert.equal(values.length, 3);
  assert.equal(opens.length, 3);
});

test('reordering keeps the same focused element and removal prunes the local selection without a callback', async () => {
  const changes: string[] = [];
  const view = (data: TreeNode[], disabled = false) => (
    <Tree
      aria-label="Files"
      items={data}
      disabled={disabled}
      defaultValue="end"
      onValueChange={(next) => changes.push(next)}
    />
  );
  await render(view(items));
  const end = row('End');
  await act(async () => end.focus());
  await render(view([...items].reverse()));
  focused('End');
  assert.equal(row('End'), end);
  assert.equal(end.getAttribute('aria-posinset'), '1');
  await render(view(items.slice(0, 1)));
  focused('Folder');
  await render(view(items, true));
  assert.equal(host.contains(document.activeElement), false);
  await render(view(items));
  assert.equal(row('End').getAttribute('aria-selected'), 'false');
  assert.equal(host.contains(document.activeElement), false);
  assert.deepEqual(changes, []);
});

test('duplicate values, including in collapsed branches, are rejected', () => {
  assert.throws(
    () =>
      renderToString(
        <Tree aria-label="Files" items={[...items, { value: 'read', label: 'Copy' }]} />,
      ),
    /Duplicate tree value: read/,
  );
});

function Sample({ motion }: { motion?: string }) {
  const tree = useTree({ items });
  const props = motion === undefined ? {} : { 'data-ui-motion': motion };
  return (
    <>
      <Tree items={items} aria-label="Headless" />
      <StyledTree items={items} aria-label="Default" {...props} />
      <StyledRoot tree={tree} aria-label="Custom">
        {tree.visibleItems.map((item) => (
          <StyledItem key={item.value} tree={tree} value={item.value} {...props}>
            {item.label}
          </StyledItem>
        ))}
      </StyledRoot>
    </>
  );
}

test('only styled views add motion and both the complete tree and separate items accept overrides', async () => {
  const motions = () =>
    Array.from(host.querySelectorAll('[data-ui-motion]'), (element) =>
      element.getAttribute('data-ui-motion'),
    );
  await render(<Sample />);
  assert.deepEqual(motions(), ['tree', 'colors', 'colors']);
  for (const motion of ['none', 'custom']) {
    await render(<Sample motion={motion} />);
    assert.deepEqual(motions(), [motion, motion, motion]);
  }
});

test('server HTML contains the mixed state and hydrates the original rows with working navigation', async () => {
  const server = Bun.spawnSync([process.execPath, `${import.meta.dir}/fixtures/ssr-tree.tsx`]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const original = rows();
  assert.equal(original.length, 5);
  assert.equal(row('Documents').getAttribute('aria-checked'), 'mixed');
  assert.equal(row('Read').tabIndex, 0);
  assert.equal(row('Team').getAttribute('aria-expanded'), 'false');
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(
        host,
        <StrictMode>
          <ServerTree />
        </StrictMode>,
        {
          onRecoverableError: (error) => errors.push(error),
        },
      );
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.ok(original.every((element, i) => rows()[i] === element));
    await act(async () => row('Read').focus());
    await key(row('Read'), 'ArrowDown');
    focused('Write');
    await key(row('Write'), ' ');
    assert.equal(row('Documents').getAttribute('aria-checked'), 'true');
    await toggle('Team');
    assert.equal(row('Invite').getAttribute('aria-checked'), 'false');
  } finally {
    warnings.mockRestore();
  }
});
