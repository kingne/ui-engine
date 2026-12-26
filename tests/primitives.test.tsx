import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  Alert,
  Avatar,
  Button,
  Progress,
  Spinner,
  Toast,
  type UseToastReturn,
  useToast,
} from '@kingne/ui-engine-react';
import { Separator, Button as StyledButton } from '@kingne/ui-engine-react/ui';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { ServerPrimitives } from './fixtures/ssr-primitives';

let root: Root | undefined;
let host: HTMLDivElement;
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
function find<T extends Element = HTMLElement>(selector: string, scope: ParentNode = host) {
  const node = scope.querySelector<T>(selector);
  assert.ok(node, selector);
  return node;
}

test('Button only submits when requested, forwards refs and blocks loading or disabled clicks', async () => {
  let submissions = 0;
  let clicks = 0;
  const ref = createRef<HTMLButtonElement>();
  const view = (loading: boolean) => (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submissions++;
      }}
    >
      <Button onClick={() => clicks++}>Preview</Button>
      <StyledButton loading={loading} type="submit" ref={ref}>
        Save
      </StyledButton>
      <Button disabled type="submit">
        Blocked
      </Button>
    </form>
  );
  await render(view(true));
  const save = ref.current;
  assert.ok(save?.disabled);
  assert.equal(save.getAttribute('aria-busy'), 'true');
  assert.equal(find('span', save).dataset.uiMotion, 'spin');
  for (const button of host.querySelectorAll('button')) button.click();
  assert.equal(clicks, 1);
  assert.equal(submissions, 0);
  await render(view(false));
  assert.equal(ref.current, save);
  assert.equal(save.hasAttribute('aria-busy'), false);
  save.click();
  assert.equal(submissions, 1);
});

test('Avatar recovers after a failed image changes, preserves its name and hides decorative avatars', async () => {
  await render(<Avatar alt="林安" src="broken" />);
  assert.equal(find('[role=img]').getAttribute('aria-label'), '林安');
  const picture = find('img');
  await act(async () => {
    picture.dispatchEvent(new window.Event('error'));
  });
  assert.equal(host.textContent, '林');
  await render(<Avatar alt="林安" src="next" fallback="LA" />);
  assert.equal(find('img').getAttribute('src'), 'next');
  await render(<Avatar alt="" fallback="LA" />);
  assert.equal(find('[aria-hidden=true]').textContent, 'LA');
});

test('Progress supports indeterminate and numeric progress. Feedback uses native semantics and explicit names', async () => {
  await render(
    <>
      <Progress aria-label="Uploading" />
      <Alert role="alert">Offline</Alert>
      <Spinner aria-label="Working" />
      <Separator orientation="vertical" />
    </>,
  );
  const progress = find<HTMLProgressElement>('progress');
  assert.equal(progress.position, -1);
  assert.ok(progress.hasAttribute('data-indeterminate'));
  assert.equal(find('[role=alert]').textContent, 'Offline');
  assert.equal(find('[role=status]').getAttribute('aria-label'), 'Working');
  assert.equal(find('hr').getAttribute('aria-orientation'), 'vertical');
  await render(<Progress aria-label="Uploading" max={4} value={1} />);
  assert.equal(find<HTMLProgressElement>('progress').position, 0.25);
  for (const value of [-1, 101, Number.NaN, Infinity]) {
    assert.throws(
      () => renderToString(<Progress aria-label="Invalid" value={value} />),
      RangeError,
    );
  }
  assert.throws(() => renderToString(<Progress aria-label="Invalid" max={0} />), RangeError);
});

let first: UseToastReturn;
let second: UseToastReturn;
function Notifications() {
  first = useToast();
  second = useToast();
  return (
    <>
      <Toast id="first" toast={first} />
      <Toast id="second" toast={second} />
    </>
  );
}
test('Toast queues are local. Same-turn updates, manual dismissal, Escape and clearing preserve other queues', async () => {
  await render(<Notifications />);
  let id = 0;
  await act(async () => {
    id = first.show('A', 0);
    first.show('B', 0);
    first.show('C', 0);
    second.show('D', 0);
    first.dismiss(id);
    first.dismiss(id);
  });
  assert.deepEqual(
    first.items.map((item) => item.message),
    ['B', 'C'],
  );
  await act(async () => find('#first button').click());
  await act(async () => {
    find('#first button').dispatchEvent(
      new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
  });
  assert.equal(first.items.length, 0);
  assert.equal(second.items[0]?.message, 'D');
  await act(async () => second.clear());
  assert.equal(host.querySelectorAll('li').length, 0);
  for (const duration of [-1, NaN, Infinity, 2147483648]) {
    assert.throws(() => first.show('Invalid', duration), RangeError);
  }
});

test('Toast pauses while hovered or focused, resumes once and clears active timers on unmount', async () => {
  await render(<Notifications />);
  const start = spyOn(globalThis, 'setTimeout');
  const stop = spyOn(globalThis, 'clearTimeout');
  try {
    await act(async () => {
      first.show('Timed', 60000);
    });
    const original = start.mock.results.at(-1)?.value;
    assert.ok(original);
    start.mockClear();
    stop.mockClear();
    await act(async () => {
      first.show('Persistent', 0);
    });
    assert.equal(start.mock.calls.length, 0);
    const item = find('li');
    await act(async () => {
      item.dispatchEvent(new window.MouseEvent('pointerover', { bubbles: true }));
    });
    assert.ok(stop.mock.calls.some(([handle]) => handle === original));
    const close = find('button', item);
    await act(async () => {
      close.dispatchEvent(new window.FocusEvent('focusin', { bubbles: true }));
    });
    await act(async () => {
      item.dispatchEvent(new window.MouseEvent('pointerout', { bubbles: true }));
    });
    assert.equal(start.mock.calls.length, 0);
    await act(async () => {
      close.dispatchEvent(new window.FocusEvent('focusout', { bubbles: true }));
    });
    assert.equal(start.mock.calls.length, 1);
    const resumed = start.mock.results.at(-1)?.value;
    assert.ok(resumed);
    const delay = start.mock.calls.at(-1)?.[1];
    assert.ok(typeof delay === 'number' && delay >= 0 && delay <= 60000);
    await act(async () => root?.unmount());
    root = undefined;
    assert.ok(stop.mock.calls.some(([handle]) => handle === resumed));
  } finally {
    start.mockRestore();
    stop.mockRestore();
  }
});

test('Only timed toasts expire automatically', async () => {
  await render(<Notifications />);
  await act(async () => {
    first.show('Timed', 5);
    first.show('Pinned', 0);
  });
  await act(async () => {
    await Bun.sleep(25);
  });
  assert.deepEqual(
    first.items.map((item) => item.message),
    ['Pinned'],
  );
});

test('styled primitives render without browser globals, hydrate and remain interactive', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-primitives.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const button = find('button');
  const nodes = Array.from(host.querySelectorAll('*'));
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerPrimitives />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.ok(nodes.every((node) => host.contains(node)));
    assert.equal(find('nav a').getAttribute('href'), '/');
    assert.equal(find('nav [aria-current=page]').textContent, 'Drafts');
    assert.equal(find('[data-ui-motion=none]').getAttribute('aria-hidden'), 'true');
    assert.equal(find('[aria-label=Busy]').dataset.uiMotion, 'spin');
    assert.equal(find('[aria-live=polite]').textContent, '');
    await act(async () => button.click());
    assert.ok(find('[aria-live=polite]').textContent?.includes('Done'));
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
  } finally {
    warnings.mockRestore();
  }
});
