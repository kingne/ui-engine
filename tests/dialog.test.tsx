import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Portal,
  useDialog,
} from '@kingne/ui-engine-react';
import { AlertDialog, Drawer, DrawerContent } from '@kingne/ui-engine-react/ui';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { Dialog as StyledDialog } from '../registry/ui/dialog';
import { ServerDialog } from './fixtures/ssr-dialog';
import { ServerWorkflow } from './fixtures/ssr-workflow';

let host: HTMLDivElement;
let root: Root | undefined;
const prototype = window.HTMLDialogElement.prototype;
const originalShow = Object.getOwnPropertyDescriptor(prototype, 'showModal');
const originalClose = Object.getOwnPropertyDescriptor(prototype, 'close');

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  // JSDOM implements the open attribute but not the top layer or focus handling.
  prototype.showModal = function () {
    assert.ok(this.isConnected && !this.open);
    this.open = true;
  };
  prototype.close = function () {
    this.open = false;
  };
});

afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  host.remove();
  if (originalShow) Object.defineProperty(prototype, 'showModal', originalShow);
  else Reflect.deleteProperty(prototype, 'showModal');
  if (originalClose) Object.defineProperty(prototype, 'close', originalClose);
  else Reflect.deleteProperty(prototype, 'close');
});

async function render(node: ReactNode) {
  root ??= createRoot(host);
  await act(async () => root?.render(<StrictMode>{node}</StrictMode>));
}

async function cancel(node: HTMLDialogElement) {
  const event = new window.Event('cancel', { cancelable: true });
  await act(async () => {
    node.dispatchEvent(event);
  });
  assert.ok(event.defaultPrevented);
}

test('dialog connects trigger and title, preserves children and never submits the parent form', async () => {
  const changes: boolean[] = [];
  const ref = createRef<HTMLDialogElement>();
  let submitted = false;
  await render(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submitted = true;
      }}
    >
      <Dialog ref={ref} title="Title" trigger="Open" onOpenChange={(next) => changes.push(next)}>
        <input />
      </Dialog>
      <Dialog title="Other" trigger="Disabled" disabled />
    </form>,
  );
  const node = ref.current;
  const [trigger, close, disabled] = host.querySelectorAll('button');
  const input = node?.querySelector('input');
  assert.ok(node && trigger && close && disabled && input);
  assert.equal(node.open, false);
  assert.equal(node.hasAttribute('data-ui-motion'), false);
  assert.equal(node.getAttribute('aria-labelledby'), node.querySelector('h2')?.id);
  assert.equal(trigger.getAttribute('aria-controls'), node.id);
  assert.notEqual(disabled.getAttribute('aria-controls'), node.id);
  await act(async () => disabled.click());
  assert.equal(host.querySelector('dialog[open]'), null);
  await act(async () => trigger.click());
  assert.ok(node.open);
  assert.equal(trigger.getAttribute('aria-expanded'), 'true');
  input.value = 'draft';
  await act(async () => close.click());
  assert.equal(node.open, false);
  await act(async () => trigger.click());
  assert.equal(node.querySelector('input')?.value, 'draft');
  await cancel(node);
  assert.deepEqual(changes, [true, false, true, false]);
  assert.equal(submitted, false);
  await act(async () => trigger.click());
  await render(null);
  assert.equal(node.open, false);
  assert.equal(ref.current, null);
});

test('a controlled parent can refuse Escape, buttons and native form closure', async () => {
  const changes: boolean[] = [];
  let nativeCloses = 0;
  const show = (open: boolean) =>
    render(
      <Dialog
        title="Title"
        trigger="Open"
        open={open}
        onClose={() => nativeCloses++}
        onOpenChange={(next) => changes.push(next)}
      />,
    );
  await show(false);
  const [trigger, close] = host.querySelectorAll('button');
  const node = host.querySelector('dialog');
  assert.ok(node && trigger && close);
  await act(async () => trigger.click());
  assert.equal(node.open, false);
  await show(true);
  await cancel(node);
  assert.ok(node.open);
  await act(async () => close.click());
  assert.ok(node.open);
  await act(async () => {
    node.close();
    node.dispatchEvent(new window.Event('close'));
  });
  assert.ok(node.open);
  await show(false);
  await show(true);
  await act(async () => {
    node.dispatchEvent(new window.Event('close'));
  });
  assert.ok(node.open);
  assert.deepEqual(changes, [true, false, false, false]);
  assert.equal(nativeCloses, 1);
});

function PortaledDialog() {
  const dialog = useDialog();
  return (
    <>
      <DialogTrigger dialog={dialog}>Open</DialogTrigger>
      <Portal>
        <DialogContent dialog={dialog} aria-label="Portaled">
          <DialogClose dialog={dialog}>Close</DialogClose>
        </DialogContent>
      </Portal>
    </>
  );
}

test('only explicit Portal composition moves the dialog outside its trigger container', async () => {
  await render(<PortaledDialog />);
  const trigger = host.querySelector('button');
  const modal = document.body.querySelector<HTMLDialogElement>(':scope > dialog');
  assert.ok(trigger && modal);
  assert.equal(host.querySelector('dialog'), null);
  assert.equal(trigger.getAttribute('aria-controls'), modal.id);
  await act(async () => trigger.click());
  assert.equal(modal.open, true);
  await cancel(modal);
  assert.equal(trigger.getAttribute('aria-expanded'), 'false');
  assert.equal(modal.open, false);
  await render(null);
  assert.equal(modal.isConnected, false);
});

function Parts({ prevent }: { prevent: boolean }) {
  const dialog = useDialog();
  return (
    <>
      <div>
        <DialogTrigger
          dialog={dialog}
          onClick={(event) => {
            if (prevent) event.preventDefault();
          }}
        >
          Open
        </DialogTrigger>
      </div>
      <DialogContent
        dialog={dialog}
        aria-label="Parts"
        onCancel={(event) => event.preventDefault()}
      >
        <DialogClose dialog={dialog} onClick={(event) => event.preventDefault()}>
          Close
        </DialogClose>
      </DialogContent>
    </>
  );
}

test('standalone parts respect cancelled trigger, close and Escape events', async () => {
  await render(<Parts prevent />);
  const [trigger, close] = host.querySelectorAll('button');
  const node = host.querySelector('dialog');
  assert.ok(node && trigger && close);
  await act(async () => trigger.click());
  assert.equal(node.open, false);
  await render(<Parts prevent={false} />);
  await act(async () => trigger.click());
  assert.ok(node.open);
  await cancel(node);
  await act(async () => close.click());
  assert.ok(node.open);
});

function Actions({ record }: { record: (next: boolean) => void }) {
  const dialog = useDialog({ onOpenChange: record });
  return (
    <button
      {...dialog.triggerAttributes}
      onClick={() => {
        dialog.show();
        dialog.show();
        dialog.close();
      }}
    >
      Run
    </button>
  );
}

test('hook actions read the latest value and skip duplicates in a single turn', async () => {
  const changes: boolean[] = [];
  await render(<Actions record={(value) => changes.push(value)} />);
  await act(async () => host.querySelector('button')?.click());
  assert.deepEqual(changes, [true, false]);
});

test('SSR hydrates the same dialog before opening it modally and supports motion overrides', async () => {
  const server = Bun.spawnSync([process.execPath, `${import.meta.dir}/fixtures/ssr-dialog.tsx`]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const node = host.querySelector('dialog');
  assert.ok(node);
  assert.equal(node.open, false);
  assert.equal(node.dataset.uiMotion, 'panel-enter');
  const errors: unknown[] = [];
  await act(async () => {
    root = hydrateRoot(host, <ServerDialog />, {
      onRecoverableError: (error) => errors.push(error),
    });
  });
  assert.deepEqual(errors, []);
  assert.equal(host.querySelector('dialog'), node);
  assert.ok(node.open);
  await cancel(node);
  assert.equal(node.open, false);
  for (const motion of ['none', 'custom']) {
    await render(<StyledDialog title="Title" trigger="Open" data-ui-motion={motion} />);
    assert.equal(host.querySelector('dialog')?.dataset.uiMotion, motion);
  }
});

test('AlertDialog names and describes the decision, runs confirmation before closing and respects cancellation', async () => {
  const log: string[] = [];
  let block = true;
  await render(
    <AlertDialog
      trigger="Archive"
      title="Archive item?"
      description="Move to archive"
      onOpenChange={(open) => log.push(open ? 'open' : 'close')}
      onConfirm={(event) => {
        log.push('confirm');
        if (block) event.preventDefault();
      }}
    />,
  );
  const node = host.querySelector('dialog');
  const [trigger, back, confirm] = host.querySelectorAll('button');
  assert.ok(node && trigger && back && confirm);
  assert.equal(node.getAttribute('role'), 'alertdialog');
  assert.equal(node.getAttribute('aria-labelledby'), node.querySelector('h2')?.id);
  assert.equal(
    document.getElementById(node.getAttribute('aria-describedby') ?? '')?.textContent,
    'Move to archive',
  );
  assert.equal(back.textContent, '取消');
  await act(async () => trigger.click());
  await act(async () => back.click());
  await act(async () => trigger.click());
  await cancel(node);
  assert.deepEqual(log, ['open', 'close', 'open', 'close']);
  await act(async () => trigger.click());
  await act(async () => confirm.click());
  assert.ok(node.open);
  block = false;
  await act(async () => confirm.click());
  assert.ok(!node.open);
  assert.deepEqual(log.slice(4), ['open', 'confirm', 'confirm', 'close']);
});

test('AlertDialog supports a disabled confirm button and parent refusal without re-triggering the operation', async () => {
  const log: string[] = [];
  const view = (disabled: boolean) => (
    <AlertDialog
      trigger="Save"
      title="Save?"
      description="Keep changes"
      open
      onOpenChange={(next) => log.push(String(next))}
      confirmDisabled={disabled}
      onConfirm={() => log.push('saved')}
    />
  );
  await render(view(true));
  const node = host.querySelector('dialog');
  const confirm = host.querySelectorAll('button')[2];
  assert.ok(node && confirm);
  await act(async () => confirm.click());
  assert.deepEqual(log, []);
  await render(view(false));
  await act(async () => confirm.click());
  assert.deepEqual(log, ['saved', 'false']);
  assert.ok(node.open);
});

function DrawerParts({ ref }: { ref: React.Ref<HTMLDialogElement> }) {
  const dialog = useDialog();
  return (
    <>
      <DialogTrigger dialog={dialog}>Options</DialogTrigger>
      <Portal>
        <DrawerContent dialog={dialog} aria-label="Options" ref={ref}>
          <DialogClose dialog={dialog}>Close</DialogClose>
        </DrawerContent>
      </Portal>
    </>
  );
}

test('Drawer uses the native dialog lifecycle, all four edges, overrides and independent portaled parts', async () => {
  const ref = createRef<HTMLDialogElement>();
  for (const side of ['top', 'right', 'bottom', 'left'] as const) {
    await render(
      <Drawer side={side} title="Filters" ref={ref} trigger="Filter" data-ui-motion="none" />,
    );
    const node = ref.current;
    assert.ok(node);
    assert.equal(node.dataset.uiMotion, 'none');
    assert.equal(node.dataset.side, side);
    await act(async () => host.querySelector('button')?.click());
    assert.ok(node.open);
    await cancel(node);
    assert.ok(!node.open);
  }
  await render(<DrawerParts ref={ref} />);
  const panel = ref.current;
  assert.ok(panel && !host.contains(panel));
  assert.equal(panel.dataset.side, 'right');
  assert.equal(panel.dataset.uiMotion, 'drawer');
  assert.equal(host.querySelector('button')?.getAttribute('aria-controls'), panel.id);
  await act(async () => host.querySelector('button')?.click());
  assert.ok(panel.open);
  await act(async () => panel.querySelector('button')?.click());
  assert.equal(panel.open, false);
  await render(null);
  assert.ok(!document.body.contains(panel));
});

test('all new components render without a DOM, reuse SSR nodes in hydration and respond after mount', async () => {
  const server = Bun.spawnSync([process.execPath, `${import.meta.dir}/fixtures/ssr-workflow.tsx`]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const nodes = Array.from(host.querySelectorAll('*'));
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    const drawer = host.querySelector<HTMLDialogElement>('dialog[data-side]');
    assert.ok(drawer && !drawer.open);
    await act(async () => {
      root = hydrateRoot(host, <ServerWorkflow />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.ok(nodes.every((node) => host.contains(node)));
    assert.ok(drawer.open);
    await cancel(drawer);
    const time = host.querySelector<HTMLInputElement>('input[type=time]');
    assert.equal(time?.value, '12:45');
    assert.equal(time?.labels?.[0]?.htmlFor, time?.id);
    assert.equal(host.querySelector('[type=file]')?.getAttribute('value'), null);
    assert.equal(
      host.querySelector('[data-ui-motion=segments] input:checked')?.getAttribute('value'),
      'draft',
    );
    assert.equal(host.querySelectorAll('[data-filled]').length, 3);
    await act(async () => host.querySelector<HTMLInputElement>('[aria-label="5 星"]')?.click());
    assert.equal(host.querySelectorAll('[data-filled]').length, 5);
    const panel = host.querySelector<HTMLDivElement>('[role=region]');
    assert.ok(panel && !panel.hidden);
    await act(async () =>
      host.querySelector<HTMLButtonElement>('button[aria-expanded]:not([aria-haspopup])')?.click(),
    );
    assert.ok(panel.hidden);
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
  } finally {
    warnings.mockRestore();
  }
});
