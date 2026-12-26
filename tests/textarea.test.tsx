import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { Textarea, useTextarea } from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { Textarea as StyledTextarea } from '../registry/ui/textarea';
import { ServerTextarea } from './fixtures/ssr-textarea';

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
function write(input: HTMLTextAreaElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLTextAreaElement.prototype,
    'value',
  )?.set;
  assert.ok(setter);
  setter.call(input, value);
}

async function edit(input: HTMLTextAreaElement, value: string, isComposing = false) {
  await act(async () => {
    write(input, value);
    input.dispatchEvent(
      new window.InputEvent('input', { bubbles: true, isComposing, cancelable: true }),
    );
  });
}

async function composition(
  input: HTMLTextAreaElement,
  type: 'compositionstart' | 'compositionend',
  value?: string,
) {
  await act(async () => {
    if (value !== undefined) write(input, value);
    input.dispatchEvent(new window.CompositionEvent(type, { bubbles: true, cancelable: true }));
  });
}

test('multiline form values, required validation, refs and reset reflect the mount default', async () => {
  const ref = createRef<HTMLTextAreaElement>();
  const changes: string[] = [];
  const view = (initial: string) => (
    <form>
      <label htmlFor="summary">Summary</label>
      <Textarea
        ref={ref}
        name="summary"
        id="summary"
        rows={5}
        cols={40}
        wrap="soft"
        defaultValue={initial}
        minLength={2}
        maxLength={80}
        required
        clearable
        clearLabel="Clear summary"
        onValueChange={(next) => changes.push(next)}
      />
    </form>
  );
  await render(view('one\r\ntwo'));
  const area = ref.current;
  const form = host.querySelector('form');
  const button = host.querySelector('button');
  assert.ok(area && form && button && area.labels?.[0]?.htmlFor === area.id);
  assert.equal(area.hasAttribute('type'), false);
  assert.equal(area.dataset.uiMotion, undefined);
  assert.deepEqual(
    [area.rows, area.cols, area.wrap, area.minLength, area.maxLength],
    [5, 40, 'soft', 2, 80],
  );
  const submitted = () => new window.FormData(form).get('summary');
  assert.equal(submitted(), 'one\ntwo');
  assert.equal(button.type, 'button');
  assert.equal(button.textContent, 'Clear summary');
  await act(async () => button.click());
  assert.ok(button.disabled && area.validity.valueMissing && document.activeElement === area);
  await edit(area, 'three\nfour');
  await render(view('ignored'));
  assert.equal(submitted(), 'three\nfour');
  await act(async () => {
    form.reset();
    assert.equal(submitted(), 'one\ntwo');
  });
  await edit(area, 'three\nfour');
  assert.deepEqual(changes, ['', 'three\nfour', 'three\nfour']);
});

test('controlled textarea can decline edits and clear, while reset preserves a new prop', async () => {
  const changes: string[] = [];
  const view = (value: string) => (
    <form>
      <Textarea name="note" value={value} clearable onValueChange={(v) => changes.push(v)} />
    </form>
  );
  await render(view('alpha\rbeta'));
  const form = host.querySelector('form');
  const area = host.querySelector('textarea');
  const button = host.querySelector('button');
  assert.ok(area && form && button);
  await edit(area, 'new\nvalue');
  assert.equal(area.value, 'alpha\nbeta');
  await act(async () => button.click());
  assert.equal(area.value, 'alpha\nbeta');
  await render(view('new\r\nvalue'));
  await act(async () => form.reset());
  assert.equal(new window.FormData(form).get('note'), 'new\nvalue');
  assert.deepEqual(changes, ['new\nvalue', '']);
});

test('IME editing on the second line commits once, honors cancellation and keeps the first line', async () => {
  const changes: string[] = [];
  let cancel = false;
  await render(
    <Textarea
      defaultValue={'标题\n'}
      onValueChange={(next) => changes.push(next)}
      onChange={(e) => {
        if (e.currentTarget.value === 'blocked') e.preventDefault();
      }}
      onCompositionEnd={(e) => {
        if (cancel) e.preventDefault();
      }}
      clearable
    />,
  );
  const area = host.querySelector('textarea');
  const clear = host.querySelector('button');
  assert.ok(area && clear);
  await edit(area, 'blocked');
  assert.equal(area.value, '标题\n');
  await composition(area, 'compositionstart');
  await edit(area, '标题\nni', true);
  await edit(area, '标题\nnihao', true);
  assert.ok(area.hasAttribute('data-composing') && clear.disabled);
  assert.equal(area.value, '标题\nnihao');
  assert.deepEqual(changes, []);
  await composition(area, 'compositionend', '标题\n你好');
  await edit(area, '标题\n你好');
  assert.ok(!area.hasAttribute('data-composing') && !clear.disabled);
  cancel = true;
  await composition(area, 'compositionstart');
  await edit(area, '标题\n你好shi', true);
  await composition(area, 'compositionend', '标题\n你好世');
  assert.equal(area.value, '标题\n你好');
  assert.deepEqual(changes, ['标题\n你好']);
});

test('external reset cancellation keeps a draft, readonly values submit and disabled fields do not', async () => {
  let cancel = true;
  await render(
    <>
      <form
        id="external"
        onReset={(event) => {
          if (cancel) event.preventDefault();
        }}
      />
      <Textarea form="external" name="reply" defaultValue="a" onValueChange={() => assert.fail()} />
      <Textarea form="external" name="author" defaultValue="writer" readOnly clearable />
      <Textarea form="external" name="locked" defaultValue="hidden" disabled clearable />
    </>,
  );
  const form = host.querySelector('form');
  const area = host.querySelector('textarea');
  assert.ok(area && form);
  assert.equal(host.querySelectorAll('button:disabled').length, 2);
  await composition(area, 'compositionstart');
  await edit(area, 'a\nni', true);
  await act(async () => form.reset());
  assert.equal(area.value, 'a\nni');
  cancel = false;
  await act(async () => form.reset());
  await composition(area, 'compositionend');
  assert.ok(!area.hasAttribute('data-composing'));
  assert.deepEqual(Array.from(new window.FormData(form)), [
    ['reply', 'a'],
    ['author', 'writer'],
  ]);
});

function Actions({ log }: { log: string[] }) {
  const note = useTextarea({ defaultValue: 'a\r\nb', onValueChange: (next) => log.push(next) });
  return (
    <button
      type="button"
      onClick={() => {
        note.setValue('a\nb');
        note.setValue('c\rd');
        note.input('c\r\nd');
        note.clear();
        note.reset();
      }}
    >
      {note.value}
    </button>
  );
}

test('hook-only actions normalize CRLF and CR, deduplicate normalized text and reset silently', async () => {
  const log: string[] = [];
  await render(<Actions log={log} />);
  await act(async () => host.querySelector('button')?.click());
  assert.equal(host.textContent, 'a\nb');
  assert.deepEqual(log, ['c\nd', '']);
});

test('server markup preserves a leading newline, escaped text, node identity and editing after hydration', async () => {
  const server = Bun.spawnSync([process.execPath, `${import.meta.dir}/fixtures/ssr-textarea.tsx`]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const form = host.querySelector('form');
  const [notes, reply] = host.querySelectorAll('textarea');
  const clear = host.querySelector('button');
  assert.ok(form && notes && reply && clear);
  const initial = '\n初稿\n<第二行> & 文本';
  assert.equal(notes.value, initial);
  assert.equal(notes.dataset.uiMotion, 'colors');
  assert.deepEqual(Array.from(new window.FormData(form)), [
    ['notes', initial],
    ['reply', ''],
  ]);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerTextarea />, { onRecoverableError: (e) => errors.push(e) });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.ok(host.contains(notes) && host.contains(reply) && host.contains(clear));
    assert.equal(notes.value, initial);
    await edit(notes, '新稿\n第二行');
    assert.equal(new window.FormData(form).get('notes'), '新稿\n第二行');
    await act(async () => clear.click());
    assert.equal(notes.value, '');
    await act(async () => form.reset());
    assert.equal(notes.value, initial);
  } finally {
    warnings.mockRestore();
  }
  for (const motion of ['none', 'custom']) {
    await render(<StyledTextarea data-ui-motion={motion} />);
    assert.equal(host.querySelector('textarea')?.dataset.uiMotion, motion);
  }
});

test('a mounted textarea cannot change control mode', async () => {
  await render(<Textarea />);
  await assert.rejects(render(<Textarea value="" onValueChange={() => {}} />), /cannot switch/);
});
