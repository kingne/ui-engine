import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { TagsInput, TagsInputField, TagsInputItem, useTagsInput } from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { TagsInput as StyledTagsInput } from '../registry/ui/tags-input';
import { ServerTagsInput } from './fixtures/ssr-tags-input';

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

function field() {
  const input = host.querySelector<HTMLInputElement>('input[type=text]');
  assert.ok(input);
  return input;
}

function submitted() {
  const form = host.querySelector('form');
  assert.ok(form);
  return new window.FormData(form).getAll('tag');
}

async function key(key: string, options: KeyboardEventInit = {}) {
  const event = new window.KeyboardEvent('keydown', {
    bubbles: true,
    cancelable: true,
    key,
    ...options,
  });
  await act(async () => {
    field().dispatchEvent(event);
  });
  return event.defaultPrevented;
}

async function paste(text: string) {
  const event = new window.Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } });
  await act(async () => {
    field().dispatchEvent(event);
  });
  return event.defaultPrevented;
}

test('only confirmed tags submit, preserving first occurrence order and ignoring duplicates', async () => {
  const log: string[][] = [];
  const ref = createRef<HTMLInputElement>();
  await render(
    <form>
      <TagsInput
        ref={ref}
        aria-label="Tags"
        name="tag"
        defaultValue={[' Alpha ', 'Alpha', '']}
        onValueChange={(next) => log.push(next)}
      />
    </form>,
  );
  const input = field();
  assert.equal(ref.current, input);
  assert.equal(input.hasAttribute('name'), false);
  assert.equal(input.parentElement?.dataset.uiMotion, undefined);
  await edit(input, ' Beta ');
  assert.deepEqual(submitted(), ['Alpha']);
  assert.equal(await key('Enter'), true);
  assert.equal(input.value, '');
  assert.deepEqual(submitted(), ['Alpha', 'Beta']);
  assert.equal(await key('Enter'), false);
  await edit(input, 'Alpha');
  await key(',');
  await edit(input, '  ');
  await key('，');
  assert.deepEqual(log, [['Alpha', 'Beta']]);
  await edit(input, '研发，');
  assert.deepEqual(submitted(), ['Alpha', 'Beta', '研发']);
  assert.equal(log.length, 2);
});

test('IME keeps composition, candidate confirmation and backspace out of tag actions', async () => {
  const log: string[][] = [];
  await render(
    <TagsInput aria-label="Tags" defaultValue={['A']} onValueChange={(next) => log.push(next)} />,
  );
  const input = field();
  await composition(input, 'compositionstart');
  assert.equal(await key('Backspace'), false);
  await edit(input, 'sheji', true);
  assert.equal(await key(','), false);
  assert.equal(await key('Enter', { isComposing: true }), false);
  await composition(input, 'compositionend', '设计');
  assert.equal(input.value, '设计');
  assert.equal(await key('Enter', { keyCode: 229 }), false);
  assert.deepEqual(log, []);
  await key('Enter');
  assert.deepEqual(log, [['A', '设计']]);
});

test('pasting multiple tags replaces the current selection and notifies once', async () => {
  const log: string[][] = [];
  await render(
    <form>
      <TagsInput
        name="tag"
        aria-label="Tags"
        defaultValue={['CSS']}
        onValueChange={(next) => log.push(next)}
      />
    </form>,
  );
  const input = field();
  await edit(input, 'one XX four');
  input.setSelectionRange(4, 6);
  assert.equal(await paste('simple text'), false);
  assert.equal(await paste(',two，CSS\r\nthree, two, '), true);
  assert.deepEqual(submitted(), ['CSS', 'one', 'two', 'three', 'four']);
  assert.deepEqual(log, [['CSS', 'one', 'two', 'three', 'four']]);
  assert.equal(input.value, '');
});

test('empty backspace and removal buttons delete one tag without losing input focus', async () => {
  await render(
    <form>
      <TagsInput aria-label="Tags" name="tag" defaultValue={['a', 'b', 'c']} />
    </form>,
  );
  const input = field();
  await edit(input, 'editing');
  assert.equal(await key('Backspace'), false);
  await edit(input, '');
  assert.equal(await key('Backspace', { repeat: true }), false);
  assert.equal(await key('Backspace', { ctrlKey: true }), false);
  assert.equal(await key('Backspace'), true);
  assert.deepEqual(submitted(), ['a', 'b']);
  const remove = host.querySelector('button');
  assert.ok(remove);
  assert.equal(remove.type, 'button');
  assert.equal(remove.getAttribute('aria-label'), '删除 a');
  remove.focus();
  await act(async () => remove.click());
  assert.equal(document.activeElement, input);
  assert.deepEqual(submitted(), ['b']);
});

test('controlled rejection retains the draft and later acceptance cannot erase a newer edit', async () => {
  const log: string[][] = [];
  const view = (value: string[]) => (
    <form>
      <TagsInput
        aria-label="Tags"
        name="tag"
        value={value}
        onValueChange={(next) => log.push(next)}
      />
    </form>
  );
  await render(view(['a']));
  const input = field();
  await edit(input, 'b');
  await key('Enter');
  assert.deepEqual(log, [['a', 'b']]);
  assert.equal(input.value, 'b');
  assert.deepEqual(submitted(), ['a']);
  await render(view(['a', 'b']));
  assert.equal(input.value, '');
  await edit(input, 'c');
  await key('Enter');
  await edit(input, 'd');
  await render(view(['a', 'b', 'c']));
  assert.equal(input.value, 'd');
  await act(async () => host.querySelector('button')?.click());
  assert.deepEqual(submitted(), ['a', 'b', 'c']);
  assert.deepEqual(log.at(-1), ['b', 'c']);
});

test('external form cancellation, reset, read-only and disabled state are respected', async () => {
  const log: string[][] = [];
  const view = (disabled = false, readOnly = false) => (
    <>
      <form id="owner" />
      <TagsInput
        name="tag"
        form="owner"
        aria-label="Tags"
        disabled={disabled}
        readOnly={readOnly}
        defaultValue={['one']}
        onValueChange={(next) => log.push(next)}
      />
    </>
  );
  await render(view());
  const input = field();
  const form = input.form;
  assert.ok(form);
  await edit(input, 'two');
  await key('Enter');
  await edit(input, 'draft');
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  await act(async () => form.reset());
  assert.equal(input.value, 'draft');
  assert.deepEqual(submitted(), ['one', 'two']);
  await act(async () => form.reset());
  assert.deepEqual(submitted(), ['one']);
  assert.equal(input.value, '');
  await render(view(false, true));
  assert.ok(input.readOnly);
  assert.equal(host.querySelector('button'), null);
  await key('Backspace');
  assert.equal(await paste('a,b'), false);
  assert.deepEqual(submitted(), ['one']);
  await render(view(true));
  assert.ok(input.disabled && host.querySelector('button')?.disabled);
  assert.deepEqual(submitted(), []);
  assert.deepEqual(log, [['one', 'two']]);
});

function Parts({ cancel }: { cancel: boolean }) {
  const tags = useTagsInput({ defaultValue: ['A'] });
  return (
    <>
      <TagsInputField
        tags={tags}
        aria-label="Keywords"
        onKeyDown={(e) => {
          if (cancel) e.preventDefault();
        }}
        onPaste={(e) => {
          if (cancel) e.preventDefault();
        }}
      />
      <button type="button" onClick={() => tags.add('B')}>
        Add
      </button>
      {tags.value.map((value) => (
        <TagsInputItem
          key={value}
          tags={tags}
          value={value}
          onRemoveClick={(e) => {
            if (cancel) e.preventDefault();
          }}
        />
      ))}
      <output>{tags.value.join(',')}</output>
    </>
  );
}

test('explicit parts share state, preserve a draft when adding a suggestion and honor cancellation', async () => {
  await render(<Parts cancel />);
  await edit(field(), 'C');
  await key('Enter');
  await paste('a,b');
  const remove = host.querySelector<HTMLButtonElement>('[aria-label="删除 A"]');
  assert.ok(remove);
  await act(async () => remove.click());
  assert.equal(host.querySelector('output')?.textContent, 'A');
  await render(<Parts cancel={false} />);
  await act(async () => host.querySelector('button')?.click());
  assert.equal(field().value, 'C');
  await key('Enter');
  await act(async () => remove.click());
  assert.equal(host.querySelector('output')?.textContent, 'B,C');
  assert.equal(document.activeElement, field());
});

function Actions({ log }: { log: string[][] }) {
  const tags = useTagsInput({
    onValueChange: (next) => {
      log.push([...next]);
      next.length = 0;
    },
  });
  return (
    <button
      type="button"
      onClick={() => {
        tags.add(' A ');
        tags.add('A');
        tags.remove('unknown');
        tags.setDraft('B');
        tags.commit();
        tags.clear();
        tags.clear();
        tags.add('C');
      }}
    >
      {tags.value.join(',')}
    </button>
  );
}

test('hook actions read the latest local snapshot and isolate callback arrays', async () => {
  const log: string[][] = [];
  await render(<Actions log={log} />);
  await act(async () => host.querySelector('button')?.click());
  assert.deepEqual(log, [['A'], ['A', 'B'], [], ['C']]);
  assert.equal(host.textContent, 'C');
  await render(<TagsInput aria-label="Switch" />);
  await assert.rejects(
    render(<TagsInput aria-label="Switch" value={[]} onValueChange={() => {}} />),
    /cannot switch/,
  );
});

test('SSR includes hidden fields and labels, hydration reuses input and removal controls', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-tags-input.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const input = field();
  const first = host.querySelector('button');
  assert.ok(first);
  assert.deepEqual(submitted(), ['设计', '开发']);
  assert.equal(input.parentElement?.dataset.uiMotion, 'colors');
  assert.ok(host.querySelector('[data-ui-motion=none] input[readonly]'));
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerTagsInput />, { onRecoverableError: (e) => errors.push(e) });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.equal(field(), input);
    assert.equal(host.querySelector('button'), first);
    await act(async () => first.click());
    await edit(input, '测试');
    await key('Enter');
    assert.deepEqual(submitted(), ['开发', '测试']);
  } finally {
    warnings.mockRestore();
  }
  await render(<StyledTagsInput aria-label="Style" data-ui-motion="custom" />);
  assert.equal(field().parentElement?.dataset.uiMotion, 'custom');
});
