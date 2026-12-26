import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Portal,
  useDropdownMenu,
} from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { DropdownMenu as StyledDropdownMenu } from '../registry/ui/dropdown-menu';
import { ServerDropdownMenu } from './fixtures/ssr-dropdown-menu';

const items = [
  { value: 'edit', label: 'Edit' },
  { value: 'move', label: 'Move', disabled: true },
  { value: 'copy', label: 'Copy' },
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

async function key(key: string, options: KeyboardEventInit = {}) {
  const event = new window.KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...options,
  });
  await act(async () => {
    document.activeElement?.dispatchEvent(event);
  });
  return event.defaultPrevented;
}

test('menu button links the panel, skips disabled items, wraps and selects once', async () => {
  const log: (string | boolean)[] = [];
  const button = createRef<HTMLButtonElement>();
  const content = createRef<HTMLDivElement>();
  await render(
    <form>
      <DropdownMenu
        items={items}
        trigger="More"
        triggerProps={{ ref: button }}
        ref={content}
        onSelect={(v) => log.push(v)}
        onOpenChange={(v) => log.push(v)}
      />
      <DropdownMenu trigger="Disabled" disabled items={items} />
    </form>,
  );
  const trigger = button.current;
  const panel = content.current;
  const disabled = host.querySelector<HTMLButtonElement>('button[aria-haspopup]:disabled');
  assert.ok(trigger && panel && disabled && panel.hidden);
  assert.equal(trigger.type, 'button');
  assert.equal(trigger.getAttribute('aria-haspopup'), 'menu');
  assert.equal(trigger.getAttribute('aria-controls'), panel.id);
  assert.equal(panel.getAttribute('role'), 'menu');
  assert.equal(panel.getAttribute('aria-labelledby'), trigger.id);
  assert.equal(panel.hasAttribute('data-ui-motion'), false);
  await act(async () => disabled.click());
  assert.equal(host.querySelector('[aria-expanded=true]'), null);
  await act(async () => trigger.focus());
  assert.equal(await key('ArrowDown', { ctrlKey: true }), false);
  assert.equal(await key('ArrowDown'), true);
  const [edit, move, copy] = panel.querySelectorAll('button');
  assert.ok(edit && move && copy && move.disabled);
  assert.equal(move.getAttribute('aria-disabled'), 'true');
  assert.equal(edit.type, 'button');
  assert.equal(edit.getAttribute('role'), 'menuitem');
  assert.equal(edit.tabIndex, -1);
  assert.equal(trigger.getAttribute('aria-expanded'), 'true');
  assert.equal(document.activeElement, edit);
  await act(async () => move.click());
  assert.deepEqual(log, [true]);
  for (const [code, expected] of [
    ['ArrowDown', copy],
    ['ArrowDown', edit],
    ['ArrowUp', copy],
    ['Home', edit],
    ['End', copy],
  ] as const) {
    assert.equal(await key(code), true);
    assert.equal(document.activeElement, expected);
  }
  // Native buttons generate the click for Enter and Space.
  assert.equal(await key('Enter'), false);
  await act(async () => copy.click());
  assert.deepEqual(log, [true, 'copy', false]);
  assert.ok(panel.hidden);
  assert.equal(document.activeElement, trigger);
  await key('ArrowUp');
  assert.equal(document.activeElement, copy);
  assert.equal(await key('Escape'), true);
  assert.equal(document.activeElement, trigger);
  await act(async () => trigger.click());
  assert.equal(document.activeElement, edit);
  assert.equal(await key('Tab', { shiftKey: true }), false);
  assert.ok(panel.hidden);
});

test('controlled requests wait for the parent, and outside presses do not steal focus or notify twice', async () => {
  const log: (boolean | string)[] = [];
  const example = (open: boolean) => (
    <>
      <DropdownMenu
        items={items}
        trigger="More"
        open={open}
        onOpenChange={(next) => log.push(next)}
        onSelect={(value) => log.push(value)}
      />
      <button type="button">Outside</button>
    </>
  );
  await render(example(false));
  const trigger = host.querySelector<HTMLButtonElement>('[aria-haspopup]');
  const panel = host.querySelector<HTMLElement>('[role=menu]');
  const outside = host.lastElementChild;
  assert.ok(trigger && panel && outside instanceof window.HTMLButtonElement);
  await act(async () => trigger.focus());
  await key('ArrowUp');
  assert.ok(panel.hidden);
  assert.equal(document.activeElement, trigger);
  await render(example(true));
  const last = panel.querySelector<HTMLButtonElement>('button:last-child');
  assert.ok(last);
  assert.equal(document.activeElement, last);
  await act(async () => last.click());
  assert.equal(panel.hidden, false);
  assert.equal(document.activeElement, last);
  await key('Escape');
  assert.equal(document.activeElement, last);
  await act(async () => {
    outside.dispatchEvent(new window.MouseEvent('pointerdown', { bubbles: true }));
    outside.focus();
    outside.dispatchEvent(new window.MouseEvent('pointerup', { bubbles: true }));
  });
  assert.deepEqual(log, [true, 'copy', false, false, false]);
  await render(example(false));
  assert.ok(panel.hidden);
  assert.equal(document.activeElement, outside);
});

test('focus survives reordering and recovers when items are disabled, removed or restored', async () => {
  const example = (options: typeof items) => (
    <DropdownMenu trigger="More" defaultOpen items={options} />
  );
  await render(example(items));
  const panel = host.querySelector<HTMLElement>('[role=menu]');
  assert.ok(panel);
  await key('End');
  const copy = document.activeElement;
  await render(example([...items].reverse()));
  assert.equal(document.activeElement, copy);
  await render(example(items.map((item) => ({ ...item, disabled: item.value !== 'edit' }))));
  assert.equal(document.activeElement?.textContent, 'Edit');
  await render(example(items.slice(1)));
  assert.equal(document.activeElement?.textContent, 'Copy');
  await render(example(items.filter((item) => item.disabled)));
  assert.equal(document.activeElement, panel);
  await render(example([]));
  assert.equal(document.activeElement, panel);
  await render(example(items));
  assert.equal(document.activeElement?.textContent, 'Edit');
  await key('Escape');
  assert.ok(panel.hidden);
});

function Parts({
  target,
  cancel,
  log,
}: {
  target: HTMLElement | null;
  cancel: boolean;
  log: string[];
}) {
  const menu = useDropdownMenu({ items, onSelect: (value) => log.push(value) });
  return (
    <>
      <DropdownMenuTrigger
        menu={menu}
        onClick={(event) => {
          if (cancel) event.preventDefault();
        }}
        onKeyDown={(event) => {
          if (cancel) event.preventDefault();
        }}
      >
        Actions
      </DropdownMenuTrigger>
      <Portal container={target}>
        <DropdownMenuContent
          menu={menu}
          align="end"
          onKeyDown={(event) => {
            if (cancel && event.key === 'Escape') event.preventDefault();
          }}
        >
          {items.map((item) => (
            <DropdownMenuItem
              menu={menu}
              value={item.value}
              key={item.value}
              onKeyDown={(event) => {
                if (cancel && event.key === 'ArrowDown') event.preventDefault();
              }}
              onClick={(event) => {
                if (cancel) event.preventDefault();
              }}
            >
              {item.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </Portal>
    </>
  );
}

test('split parts honor cancellation, follow a delayed Portal target and clean up on unmount', async () => {
  const target = document.createElement('div');
  const other = document.createElement('div');
  const outside = document.createElement('button');
  const log: string[] = [];
  document.body.append(target, other, outside);
  try {
    await render(<Parts target={null} log={log} cancel />);
    const trigger = host.querySelector('button');
    assert.ok(trigger);
    let y = 80;
    trigger.getBoundingClientRect = () => new window.DOMRect(100, y, 40, 30);
    await act(async () => trigger.focus());
    await key('ArrowDown');
    await act(async () => trigger.click());
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
    await render(<Parts target={null} log={log} cancel={false} />);
    await act(async () => trigger.click());
    assert.equal(document.activeElement, trigger);
    await render(<Parts target={target} log={log} cancel />);
    const panel = target.querySelector<HTMLElement>('[role=menu]');
    const first = target.querySelector('button');
    assert.ok(panel && first);
    assert.equal(document.activeElement, first);
    assert.equal(panel.style.top, '118px');
    y += 40;
    window.dispatchEvent(new window.Event('scroll'));
    assert.equal(panel.style.top, '158px');
    await key('ArrowDown');
    await key('Escape');
    await act(async () => first.click());
    assert.equal(document.activeElement, first);
    assert.deepEqual(log, []);
    await render(<Parts target={other} log={log} cancel={false} />);
    assert.equal(target.childElementCount, 0);
    assert.equal(document.activeElement, other.querySelector('button'));
    await act(async () => outside.focus());
    assert.equal(document.activeElement, outside);
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
    await act(async () => trigger.click());
    await render(null);
    assert.equal(other.childElementCount, 0);
    y += 40;
    window.dispatchEvent(new window.Event('scroll'));
    assert.equal(panel.style.top, '158px');
  } finally {
    target.remove();
    other.remove();
    outside.remove();
  }
});

function Actions({ log }: { log: (boolean | string)[] }) {
  const menu = useDropdownMenu({
    items,
    onOpenChange: (v) => log.push(v),
    onSelect: (v) => log.push(v),
  });
  return (
    <button
      {...menu.triggerAttributes}
      onClick={() => {
        menu.select('edit');
        menu.show();
        menu.show();
        menu.select('move');
        menu.select('missing');
        menu.select('copy');
        menu.toggle();
        menu.close();
      }}
    >
      Custom
    </button>
  );
}

test('hook actions use the latest state and ignore selections while closed, disabled or unknown', async () => {
  const log: (boolean | string)[] = [];
  await render(<Actions log={log} />);
  await act(async () => host.querySelector('button')?.click());
  assert.deepEqual(log, [true, 'copy', false, true, false]);
});

test('SSR hydrates inline and default-open portaled menus, preserves ids and supports motion overrides', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-dropdown-menu.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const inline = host.querySelector<HTMLElement>('[role=menu]');
  const [first, second] = host.querySelectorAll<HTMLButtonElement>('button[aria-haspopup]');
  assert.ok(inline?.hidden && first && second);
  assert.equal(inline.dataset.uiMotion, 'panel-enter');
  const id = second.getAttribute('aria-controls');
  assert.ok(id && !document.getElementById(id));
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerDropdownMenu />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.ok(host.contains(first) && host.contains(second) && host.contains(inline));
    const portal = document.getElementById(id);
    assert.ok(portal && !portal.hidden);
    assert.equal(portal.parentElement, document.body);
    assert.equal(portal.dataset.uiMotion, 'none');
    assert.equal(document.activeElement?.textContent, 'Copy');
    await key('Escape');
    assert.equal(document.activeElement, second);
    assert.ok(portal.hidden);
    await act(async () => first.click());
    assert.equal(inline.hidden, false);
    assert.equal(document.activeElement, inline.lastElementChild);
  } finally {
    warnings.mockRestore();
  }
  await render(<StyledDropdownMenu trigger="Actions" items={items} data-ui-motion="custom" />);
  assert.equal(host.querySelector<HTMLElement>('[role=menu]')?.dataset.uiMotion, 'custom');
});
