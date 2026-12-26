import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { Portal, Tooltip, TooltipContent, TooltipTrigger, useTooltip } from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { Tooltip as StyledTooltip } from '../registry/ui/tooltip';
import { ServerTooltip } from './fixtures/ssr-tooltip';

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

async function pointer(target: Element, type: 'pointerover' | 'pointerout', pointerType = 'mouse') {
  const event = new window.MouseEvent(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  await act(async () => {
    target.dispatchEvent(event);
  });
}

async function pressEscape(target: Element | Document) {
  const event = new window.KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true,
    cancelable: true,
  });
  await act(async () => {
    target.dispatchEvent(event);
  });
  return event.defaultPrevented;
}

test('keyboard focus shows a description immediately and Escape keeps focus on the button', async () => {
  const changes: boolean[] = [];
  const button = createRef<HTMLButtonElement>();
  const panel = createRef<HTMLDivElement>();
  await render(
    <form>
      <Tooltip
        trigger="Pin"
        ref={panel}
        triggerProps={{ ref: button }}
        onOpenChange={(value) => changes.push(value)}
      >
        Keep at top
      </Tooltip>
      <Tooltip trigger="Disabled" disabled delay={0}>
        Unavailable
      </Tooltip>
    </form>,
  );
  const trigger = button.current;
  const tip = panel.current;
  const disabled = host.querySelector('button:disabled');
  assert.ok(trigger && tip && disabled);
  assert.equal(trigger.type, 'button');
  assert.equal(trigger.getAttribute('aria-describedby'), tip.id);
  assert.equal(trigger.hasAttribute('aria-expanded'), false);
  assert.equal(tip.getAttribute('role'), 'tooltip');
  assert.equal(tip.hasAttribute('data-ui-motion'), false);
  assert.ok(tip.hidden);
  await pointer(disabled, 'pointerover');
  assert.equal(host.querySelector('[role=tooltip]:not([hidden])'), null);
  await act(async () => trigger.focus());
  assert.equal(tip.hidden, false);
  await pointer(trigger, 'pointerover');
  await pointer(trigger, 'pointerout');
  assert.equal(tip.hidden, false);
  assert.equal(await pressEscape(trigger), true);
  assert.equal(document.activeElement, trigger);
  assert.ok(tip.hidden);
  await act(async () => trigger.blur());
  await act(async () => trigger.focus());
  await act(async () => trigger.blur());
  assert.deepEqual(changes, [true, false, true, false]);
  assert.equal(await pressEscape(document), false);
});

function Example({ record }: { record: (next: boolean) => void }) {
  const tooltip = useTooltip({ delay: 0, closeDelay: 20, onOpenChange: record });
  return (
    <>
      <TooltipTrigger tooltip={tooltip}>Zoom</TooltipTrigger>
      <Portal>
        <TooltipContent tooltip={tooltip} align="start">
          Enlarge
        </TooltipContent>
      </Portal>
    </>
  );
}

test('hover can cross the gap into a portaled tooltip without changing focus', async () => {
  const changes: boolean[] = [];
  await render(<Example record={(next) => changes.push(next)} />);
  const trigger = host.querySelector('button');
  const tip = document.querySelector<HTMLElement>('body > [role=tooltip]');
  assert.ok(trigger && tip);
  trigger.getBoundingClientRect = () => new window.DOMRect(80, 120, 40, 30);
  tip.getBoundingClientRect = () => new window.DOMRect(0, 0, 100, 24);
  await pointer(trigger, 'pointerover', 'touch');
  assert.ok(tip.hidden);
  await pointer(trigger, 'pointerover');
  assert.equal(tip.style.left, '80px');
  assert.equal(tip.style.top, '88px');
  assert.equal(tip.dataset.side, 'top');
  assert.equal(document.activeElement, document.body);
  await pointer(trigger, 'pointerout');
  await pointer(tip, 'pointerover');
  await act(async () => {
    await Bun.sleep(35);
  });
  assert.equal(tip.hidden, false);
  await pointer(tip, 'pointerout');
  await act(async () => {
    await Bun.sleep(35);
  });
  assert.ok(tip.hidden);
  assert.deepEqual(changes, [true, false]);
  await pointer(trigger, 'pointerover');
  await pressEscape(document);
  assert.ok(tip.hidden);
  await render(null);
  assert.ok(!tip.isConnected);
  assert.equal(await pressEscape(document), false);
});

test('disabling an open uncontrolled tooltip clears hover and closes it once', async () => {
  const calls: boolean[] = [];
  const example = (disabled: boolean) => (
    <Tooltip trigger="Pin" delay={0} disabled={disabled} onOpenChange={(v) => calls.push(v)}>
      Keep at top
    </Tooltip>
  );
  await render(example(false));
  const trigger = host.querySelector('button');
  const tip = host.querySelector<HTMLElement>('[role=tooltip]');
  assert.ok(trigger && tip);
  await pointer(trigger, 'pointerover');
  assert.equal(tip.hidden, false);
  await render(example(true));
  assert.ok(tip.hidden);
  await render(example(false));
  assert.ok(tip.hidden);
  assert.deepEqual(calls, [true, false]);
});

test('delayed hover cancels on leave, disable and unmount, and uses the latest callback', async () => {
  const calls: string[] = [];
  const example = (label: string, disabled = false) => (
    <Tooltip trigger="Pin" delay={20} disabled={disabled} onOpenChange={() => calls.push(label)}>
      Keep at top
    </Tooltip>
  );
  await render(example('first'));
  const button = host.querySelector('button');
  assert.ok(button);
  await pointer(button, 'pointerover');
  await pointer(button, 'pointerout');
  await Bun.sleep(35);
  assert.deepEqual(calls, []);
  await pointer(button, 'pointerover');
  await render(example('disabled', true));
  await render(example('again'));
  await Bun.sleep(35);
  assert.deepEqual(calls, []);
  await pointer(button, 'pointerover');
  await render(example('latest'));
  assert.deepEqual(calls, []);
  await act(async () => {
    await Bun.sleep(35);
  });
  assert.deepEqual(calls, ['latest']);
  await pressEscape(document);
  await pointer(button, 'pointerover');
  await render(null);
  await Bun.sleep(35);
  assert.deepEqual(calls, ['latest', 'latest']);
});

test('controlled requests can be refused, user handlers can cancel, and motion is overridable', async () => {
  const calls: boolean[] = [];
  const example = (open: boolean, cancel = false) => (
    <StyledTooltip
      trigger="Help"
      open={open}
      onOpenChange={(v) => calls.push(v)}
      delay={0}
      data-ui-motion="custom"
      triggerProps={{
        onPointerEnter(event) {
          if (cancel) event.preventDefault();
        },
        onFocus(event) {
          if (cancel) event.preventDefault();
        },
        onKeyDown(event) {
          if (cancel) event.preventDefault();
        },
      }}
    >
      Help text
    </StyledTooltip>
  );
  await render(example(false, true));
  const button = host.querySelector('button');
  const tip = host.querySelector<HTMLElement>('[role=tooltip]');
  assert.ok(button && tip);
  assert.equal(tip.dataset.uiMotion, 'custom');
  await pointer(button, 'pointerover');
  await act(async () => button.focus());
  assert.deepEqual(calls, []);
  await render(example(false));
  await pointer(button, 'pointerover');
  assert.ok(tip.hidden);
  assert.deepEqual(calls, [true]);
  await render(example(true, true));
  await pressEscape(button);
  assert.deepEqual(calls, [true]);
  await render(example(true));
  await pressEscape(button);
  assert.deepEqual(calls, [true, false]);
  assert.equal(tip.hidden, false);
});

function Custom({ record }: { record: (next: boolean) => void }) {
  const tooltip = useTooltip({ onOpenChange: record });
  return (
    <>
      <button
        {...tooltip.triggerAttributes}
        onClick={() => {
          tooltip.show();
          tooltip.show();
          tooltip.close();
          tooltip.show();
        }}
      >
        Actions
      </button>
      <span {...tooltip.contentAttributes} hidden={!tooltip.open}>
        Description
      </span>
    </>
  );
}

test('pure hook actions deduplicate synchronous changes and support custom markup', async () => {
  const calls: boolean[] = [];
  await render(<Custom record={(next) => calls.push(next)} />);
  await act(async () => host.querySelector('button')?.click());
  assert.deepEqual(calls, [true, false, true]);
  assert.equal(host.querySelector('span')?.hidden, false);
});

test('SSR hydrates hidden inline content and mounts Portal without moving focus', async () => {
  const server = Bun.spawnSync([process.execPath, `${import.meta.dir}/fixtures/ssr-tooltip.tsx`]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const inline = host.querySelector<HTMLElement>('[role=tooltip]');
  const [first, second] = host.querySelectorAll('button');
  assert.ok(inline?.hidden && first && second);
  assert.equal(inline.dataset.uiMotion, 'panel-enter');
  const id = second.getAttribute('aria-describedby');
  assert.ok(id && !document.getElementById(id));
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerTooltip />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.ok(host.contains(first) && host.contains(second) && host.contains(inline));
    assert.equal(inline.hidden, false);
    const portaled = document.getElementById(id);
    assert.ok(portaled && !portaled.hidden);
    assert.equal(portaled.parentElement, document.body);
    assert.equal(portaled.dataset.uiMotion, 'none');
    assert.equal(document.activeElement, document.body);
    await act(async () => second.focus());
    await act(async () => second.blur());
    assert.ok(portaled.hidden && !inline.hidden);
  } finally {
    warnings.mockRestore();
  }
});
