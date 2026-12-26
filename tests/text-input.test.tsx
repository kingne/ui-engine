import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { TextInput, useTextInput } from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { TextInput as StyledTextInput } from '../registry/ui/text-input';
import { ServerTextInput } from './fixtures/ssr-text-input';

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

test('uncontrolled native text validation, ref, clear focus and reset use the mount default', async () => {
  const ref = createRef<HTMLInputElement>();
  const log: string[] = [];
  let submits = 0;
  const view = (initial: string) => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submits++;
      }}
    >
      <label htmlFor="username">Username</label>
      <TextInput
        id="username"
        ref={ref}
        name="username"
        required
        pattern="[a-z]{3,8}"
        minLength={3}
        maxLength={8}
        clearable
        clearLabel="Clear name"
        defaultValue={initial}
        onValueChange={(v) => log.push(v)}
      />
    </form>
  );
  await render(view('alpha'));
  const input = ref.current;
  const form = host.querySelector('form');
  const clear = host.querySelector('button');
  assert.ok(form && input && clear && input.labels?.[0]?.htmlFor === input.id);
  assert.equal(input.type, 'text');
  assert.equal(input.dataset.uiMotion, undefined);
  assert.deepEqual([input.minLength, input.maxLength], [3, 8]);
  assert.equal(clear.type, 'button');
  assert.equal(clear.textContent, 'Clear name');
  await edit(input, 'A1');
  assert.ok(input.validity.patternMismatch);
  await act(async () => clear.click());
  assert.ok(document.activeElement === input && input.validity.valueMissing && clear.disabled);
  assert.equal(submits, 0);
  assert.equal(new window.FormData(form).get('username'), '');
  await edit(input, 'bravo');
  await render(view('later'));
  assert.ok(form.checkValidity());
  assert.equal(new window.FormData(form).get('username'), 'bravo');
  await act(async () => {
    form.reset();
    assert.equal(new window.FormData(form).get('username'), 'alpha');
  });
  await edit(input, 'bravo');
  assert.deepEqual(log, ['A1', '', 'bravo', 'bravo']);
});

test('composition keeps pinyin local and commits the entire edited string exactly once', async () => {
  const log: string[] = [];
  const events: string[] = [];
  await render(
    <TextInput
      clearable
      defaultValue="标题："
      onCompositionStart={() => events.push('start')}
      onChange={(e) => events.push(e.currentTarget.value)}
      onCompositionEnd={() => events.push('end')}
      onValueChange={(v) => log.push(v)}
    />,
  );
  const input = host.querySelector('input');
  const clear = host.querySelector('button');
  assert.ok(input && clear);
  await composition(input, 'compositionstart');
  await edit(input, '标题：n', true);
  await edit(input, '标题：nihao', true);
  assert.ok(input.hasAttribute('data-composing') && clear.disabled);
  assert.equal(input.value, '标题：nihao');
  assert.deepEqual(log, []);
  await edit(input, '标题：你好');
  assert.deepEqual(log, []);
  await composition(input, 'compositionend');
  await edit(input, '标题：你好');
  assert.ok(!input.hasAttribute('data-composing') && !clear.disabled);
  assert.deepEqual(log, ['标题：你好']);
  assert.deepEqual(events, ['start', '标题：n', '标题：nihao', '标题：你好', 'end']);
  await composition(input, 'compositionstart');
  await edit(input, '标题：你好shi', true);
  await composition(input, 'compositionend', '标题：你好');
  assert.equal(input.value, '标题：你好');
  assert.deepEqual(log, ['标题：你好']);
});

test('a controlled parent can decline edits, final IME text and clear without losing the committed value', async () => {
  const log: string[] = [];
  const view = (value: string) => (
    <form>
      <TextInput clearable name="q" value={value} onValueChange={(v) => log.push(v)} />
    </form>
  );
  await render(view(''));
  const input = host.querySelector('input');
  const form = host.querySelector('form');
  const clear = host.querySelector('button');
  assert.ok(input && clear && form);
  await edit(input, 'x');
  assert.equal(input.value, '');
  await composition(input, 'compositionstart');
  await edit(input, 'zhong', true);
  await render(view(''));
  assert.equal(input.value, 'zhong');
  await composition(input, 'compositionend', '中');
  assert.equal(input.value, '');
  assert.equal(new window.FormData(form).get('q'), '');
  await render(view('中'));
  await act(async () => clear.click());
  assert.equal(input.value, '中');
  await act(async () => form.reset());
  assert.equal(input.value, '中');
  assert.deepEqual(log, ['x', '中', '']);
});

test('canceling change or composition end does not leak edits into state', async () => {
  const log: string[] = [];
  await render(
    <TextInput
      defaultValue="a"
      onValueChange={(v) => log.push(v)}
      onChange={(event) => {
        if (event.currentTarget.value === 'b') event.preventDefault();
      }}
      onCompositionEnd={(event) => event.preventDefault()}
    />,
  );
  const input = host.querySelector('input');
  assert.ok(input);
  await edit(input, 'b');
  assert.equal(input.value, 'a');
  await composition(input, 'compositionstart');
  await edit(input, 'ani', true);
  await composition(input, 'compositionend', 'a你');
  assert.equal(input.value, 'a');
  await edit(input, 'ok');
  assert.deepEqual(log, ['ok']);
});

test('a canceled external reset preserves a draft and a successful reset ignores late composition end', async () => {
  let cancel = true;
  const log: string[] = [];
  await render(
    <>
      <form
        id="external"
        onReset={(e) => {
          if (cancel) e.preventDefault();
        }}
      />
      <TextInput
        name="title"
        form="external"
        defaultValue="初稿"
        onValueChange={(v) => log.push(v)}
      />
      <TextInput name="author" form="external" readOnly clearable defaultValue="writer" />
      <TextInput name="extra" form="external" disabled clearable defaultValue="secret" />
    </>,
  );
  const form = host.querySelector('form');
  const [input, author, extra] = host.querySelectorAll('input');
  assert.ok(form && input && author && extra && author.readOnly && extra.disabled);
  assert.equal(host.querySelectorAll('button:disabled').length, 2);
  await edit(input, '文档');
  await composition(input, 'compositionstart');
  await edit(input, '文档ming', true);
  await act(async () => form.reset());
  assert.equal(input.value, '文档ming');
  cancel = false;
  await act(async () => form.reset());
  await composition(input, 'compositionend');
  assert.ok(!input.hasAttribute('data-composing'));
  assert.deepEqual(Array.from(new window.FormData(form)), [
    ['title', '初稿'],
    ['author', 'writer'],
  ]);
  assert.deepEqual(log, ['文档']);
});

function Actions({ log, disabled }: { log: string[]; disabled: boolean }) {
  const text = useTextInput({
    defaultValue: 'original',
    disabled,
    onValueChange: (v) => log.push(v),
  });
  return (
    <button
      type="button"
      onClick={() => {
        text.startComposition();
        text.input('ca');
        text.endComposition('草');
        text.setValue('草');
        text.clear();
        text.clear();
        text.reset();
      }}
    >
      {text.value}
    </button>
  );
}

test('hook actions read the latest value synchronously and respect disabled and equal values', async () => {
  const log: string[] = [];
  await render(<Actions disabled={false} log={log} />);
  await act(async () => host.querySelector('button')?.click());
  assert.deepEqual(log, ['草', '']);
  assert.equal(host.textContent, 'original');
  await render(<Actions disabled log={log} />);
  await act(async () => host.querySelector('button')?.click());
  assert.deepEqual(log, ['草', '']);
});

test('SSR and hydration reuse labeled controls and support composition, clearing and native reset', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-text-input.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const [title, author] = host.querySelectorAll('input');
  const clear = host.querySelector('button');
  const form = host.querySelector('form');
  assert.ok(form && title && author && clear);
  assert.equal(title.labels?.[0]?.htmlFor, title.id);
  assert.equal(title.dataset.uiMotion, 'colors');
  assert.deepEqual(Array.from(new window.FormData(form)), [
    ['title', '初稿'],
    ['author', ''],
  ]);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerTextInput />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.ok(host.contains(title) && host.contains(author) && host.contains(clear));
    await composition(title, 'compositionstart');
    await edit(title, 'ni', true);
    await composition(title, 'compositionend', '你');
    assert.equal(new window.FormData(form).get('title'), '你');
    await act(async () => clear.click());
    assert.equal(title.value, '');
    await act(async () => form.reset());
    assert.equal(title.value, '初稿');
  } finally {
    warnings.mockRestore();
  }
  for (const motion of ['none', 'custom']) {
    await render(<StyledTextInput data-ui-motion={motion} />);
    assert.equal(host.querySelector('input')?.dataset.uiMotion, motion);
  }
});

test('a mounted text input cannot switch modes', async () => {
  await render(<TextInput value="" onValueChange={() => {}} />);
  await assert.rejects(render(<TextInput />), /cannot switch/);
});

test('a trailing composition input cannot repeat a declined request', async () => {
  const log: string[] = [];
  await render(<TextInput value="" onValueChange={(next) => log.push(next)} />);
  const input = host.querySelector('input');
  assert.ok(input);
  await composition(input, 'compositionstart');
  await edit(input, 'ni', true);
  await composition(input, 'compositionend', '你');
  await act(async () => {
    write(input, '你');
    input.dispatchEvent(
      new window.InputEvent('input', { bubbles: true, inputType: 'insertFromComposition' }),
    );
  });
  assert.equal(input.value, '');
  assert.deepEqual(log, ['你']);
  await edit(input, '你');
  assert.deepEqual(log, ['你', '你']);
});

test('native composing input starts a draft and locking the input abandons it', async () => {
  const log: string[] = [];
  const view = (readOnly: boolean) => (
    <TextInput readOnly={readOnly} defaultValue="A" clearable onValueChange={(v) => log.push(v)} />
  );
  await render(view(false));
  const input = host.querySelector('input');
  assert.ok(input);
  await edit(input, 'Ani', true);
  assert.equal(input.value, 'Ani');
  assert.ok(input.hasAttribute('data-composing'));
  await render(view(true));
  assert.equal(input.value, 'A');
  assert.ok(input.readOnly && !input.hasAttribute('data-composing'));
  await render(view(false));
  await composition(input, 'compositionend');
  await edit(input, 'B');
  assert.deepEqual(log, ['B']);
});
