import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Portal,
  usePopover,
} from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { Popover as StyledPopover } from '../registry/ui/popover';
import { ServerPopover } from './fixtures/ssr-popover';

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

async function pressEscape() {
  const event = new window.KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true,
    cancelable: true,
  });
  await act(async () => {
    document.activeElement?.dispatchEvent(event);
  });
  assert.ok(event.defaultPrevented);
}

async function pressOutside(target: HTMLElement) {
  await act(async () => {
    target.dispatchEvent(new window.MouseEvent('pointerdown', { bubbles: true }));
    target.focus();
    target.dispatchEvent(new window.MouseEvent('pointerup', { bubbles: true }));
  });
}

test('inline popover links a nonmodal panel, retains inputs and restores focus after Escape', async () => {
  const changes: boolean[] = [];
  const ref = createRef<HTMLDivElement>();
  await render(
    <form>
      <Popover
        trigger="Open"
        title="Details"
        ref={ref}
        onOpenChange={(value) => changes.push(value)}
      >
        <input />
      </Popover>
      <Popover trigger="Disabled" title="Other" disabled />
    </form>,
  );
  const [trigger, close, disabled] = host.querySelectorAll('button');
  const panel = ref.current;
  const input = panel?.querySelector('input');
  assert.ok(trigger && close && disabled && panel && input);
  assert.ok(panel.hidden);
  assert.equal(panel.getAttribute('role'), 'dialog');
  assert.equal(panel.hasAttribute('aria-modal'), false);
  assert.equal(panel.hasAttribute('data-ui-motion'), false);
  assert.equal(panel.getAttribute('aria-labelledby'), panel.querySelector('h2')?.id);
  assert.equal(trigger.getAttribute('aria-controls'), panel.id);
  assert.equal(trigger.type, 'button');
  assert.equal(close.type, 'button');
  await act(async () => disabled.click());
  assert.equal(host.querySelector('[aria-expanded=true]'), null);
  await act(async () => trigger.click());
  assert.equal(document.activeElement, panel);
  assert.equal(trigger.getAttribute('aria-expanded'), 'true');
  await act(async () => close.focus());
  input.value = 'draft';
  await pressEscape();
  assert.equal(document.activeElement, trigger);
  assert.equal(panel.hidden, true);
  await act(async () => trigger.click());
  assert.equal(panel.querySelector('input')?.value, 'draft');
  await act(async () => close.click());
  assert.equal(panel.hidden, true);
  assert.deepEqual(changes, [true, false, true, false]);
  await render(null);
  assert.equal(ref.current, null);
});

test('controlled requests can be refused, including outside press followed by focus', async () => {
  const requests: boolean[] = [];
  const show = (open: boolean) =>
    render(
      <>
        <Popover
          trigger="Open"
          title="Details"
          open={open}
          onOpenChange={(next) => requests.push(next)}
        />
        <button type="button">External</button>
      </>,
    );
  await show(false);
  const [trigger, close, outside] = host.querySelectorAll('button');
  const panel = host.querySelector<HTMLElement>('[role=dialog]');
  assert.ok(trigger && close && outside && panel);
  await act(async () => trigger.click());
  assert.ok(panel.hidden);
  await show(true);
  await pressEscape();
  assert.equal(document.activeElement, panel);
  await act(async () => close.click());
  assert.equal(panel.hidden, false);
  await pressOutside(outside);
  assert.equal(panel.hidden, false);
  assert.deepEqual(requests, [true, false, false, false]);
  await show(false);
  assert.equal(document.activeElement, outside);
  await pressOutside(outside);
  assert.equal(requests.length, 4);
});

test('repositioning preserves focus, uses the current callback and stops listening on unmount', async () => {
  const calls: string[] = [];
  const show = (align: 'start' | 'end') =>
    render(
      <Popover
        open
        trigger="Open"
        title="Title"
        align={align}
        onOpenChange={() => calls.push(align)}
      />,
    );
  await show('start');
  const close = host.querySelector<HTMLButtonElement>('[role=dialog] button');
  assert.ok(close);
  await act(async () => close.focus());
  await show('end');
  assert.equal(document.activeElement, close);
  await pressEscape();
  assert.deepEqual(calls, ['end']);
  await render(null);
  await pressOutside(host);
  assert.deepEqual(calls, ['end']);
});

function Parts({ block, target }: { block: boolean; target?: HTMLElement | null }) {
  const popover = usePopover();
  return (
    <>
      <PopoverTrigger
        popover={popover}
        onClick={(event) => {
          if (block) event.preventDefault();
        }}
      >
        Show
      </PopoverTrigger>
      <Portal container={target}>
        <PopoverContent
          popover={popover}
          aria-label="Filters"
          onKeyDown={(event) => {
            if (block) event.preventDefault();
          }}
        >
          <PopoverClose
            popover={popover}
            onClick={(event) => {
              if (block) event.preventDefault();
            }}
          >
            Done
          </PopoverClose>
        </PopoverContent>
      </Portal>
      <button type="button">External</button>
    </>
  );
}

test('explicit Portal handles a delayed target, cancelled events and focus leaving the panel', async () => {
  const target = document.createElement('div');
  document.body.append(target);
  try {
    await render(<Parts block target={null} />);
    const [trigger, outside] = host.querySelectorAll('button');
    assert.ok(trigger && outside);
    await act(async () => trigger.click());
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
    await render(<Parts block={false} target={null} />);
    await act(async () => trigger.click());
    assert.equal(document.querySelector('[role=dialog]'), null);
    await render(<Parts block target={target} />);
    const panel = target.querySelector<HTMLElement>('[role=dialog]');
    const close = panel?.querySelector('button');
    assert.ok(panel && close);
    assert.equal(document.activeElement, panel);
    await pressEscape();
    await pressOutside(close);
    await act(async () => close.click());
    assert.equal(panel.hidden, false);
    await act(async () => outside.focus());
    assert.equal(panel.hidden, true);
    assert.equal(document.activeElement, outside);
    await render(<Parts block={false} target={target} />);
    await act(async () => trigger.click());
    await pressOutside(outside);
    assert.equal(panel.hidden, true);
    assert.equal(document.activeElement, outside);
    await render(null);
    assert.equal(target.childNodes.length, 0);
  } finally {
    target.remove();
  }
});

function Actions({ record }: { record: (next: boolean) => void }) {
  const popover = usePopover({ onOpenChange: record });
  return (
    <button
      {...popover.triggerAttributes}
      ref={popover.registerTrigger}
      onClick={() => {
        popover.show();
        popover.show();
        popover.toggle();
        popover.close();
      }}
    >
      Actions
    </button>
  );
}

test('pure hook actions skip duplicates and toggle from the latest field snapshot', async () => {
  const log: boolean[] = [];
  await render(<Actions record={(value) => log.push(value)} />);
  await act(async () => host.querySelector('button')?.click());
  assert.deepEqual(log, [true, false]);
});

test('SSR hydrates inline and default-open portaled popovers without replacing triggers', async () => {
  const server = Bun.spawnSync([process.execPath, `${import.meta.dir}/fixtures/ssr-popover.tsx`]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const inline = host.querySelector<HTMLElement>('[role=dialog]');
  const trigger = host.querySelector('button[aria-expanded=true]');
  assert.ok(inline?.hidden && trigger);
  assert.equal(inline.dataset.uiMotion, 'panel-enter');
  const id = trigger.getAttribute('aria-controls');
  assert.ok(id);
  assert.equal(document.getElementById(id), null);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerPopover />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.ok(host.contains(trigger) && host.contains(inline));
    const panel = document.getElementById(id);
    assert.ok(panel && !panel.hidden);
    assert.equal(panel.parentElement, document.body);
    assert.equal(document.activeElement, panel);
    await pressEscape();
    assert.equal(document.activeElement, trigger);
    assert.ok(panel.hidden);
  } finally {
    warnings.mockRestore();
  }
  for (const motion of ['none', 'custom']) {
    await render(<StyledPopover title="Title" trigger="Open" data-ui-motion={motion} />);
    assert.equal(host.querySelector<HTMLElement>('[role=dialog]')?.dataset.uiMotion, motion);
  }
});
