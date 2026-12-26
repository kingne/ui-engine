import './dom';
import { afterEach, beforeEach, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Portal,
  Steps,
  useCollapsible,
} from '@kingne/ui-engine-react';
import {
  EmptyState,
  Collapsible as StyledCollapsible,
  Steps as StyledSteps,
} from '@kingne/ui-engine-react/ui';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

let host: HTMLDivElement;
let root: Root;
beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
});
async function render(node: ReactNode) {
  await act(async () => root.render(<StrictMode>{node}</StrictMode>));
}

test('Collapsible retains content state, isolates instances and wires the trigger and region', async () => {
  const changes: boolean[] = [];
  await render(
    <form>
      <Collapsible trigger="Details" onOpenChange={(open) => changes.push(open)}>
        <input defaultValue="initial" />
      </Collapsible>
      <StyledCollapsible defaultOpen disabled trigger="Locked" data-ui-motion="none">
        Second
      </StyledCollapsible>
    </form>,
  );
  const [trigger, locked] = host.querySelectorAll('button');
  const [panel, second] = host.querySelectorAll<HTMLElement>('[role=region]');
  const input = host.querySelector('input');
  assert.ok(trigger && locked && panel && second && input);
  assert.ok(panel.hidden && !second.hidden && locked.disabled);
  assert.equal(trigger.type, 'button');
  assert.equal(trigger.getAttribute('aria-controls'), panel.id);
  assert.equal(panel.getAttribute('aria-labelledby'), trigger.id);
  assert.notEqual(trigger.id, locked.id);
  assert.equal(panel.dataset.uiMotion, undefined);
  assert.equal(second.dataset.uiMotion, 'none');
  await act(async () => trigger.click());
  input.value = 'edited';
  await act(async () => trigger.click());
  assert.ok(panel.hidden);
  await act(async () => trigger.click());
  assert.equal(trigger.getAttribute('aria-expanded'), 'true');
  assert.equal(host.querySelector('input')?.value, 'edited');
  assert.deepEqual(changes, [true, false, true]);
});

test('controlled refusal keeps focus in the panel. Committing close returns it to the trigger', async () => {
  const changes: boolean[] = [];
  const view = (open: boolean) => (
    <Collapsible open={open} onOpenChange={(next) => changes.push(next)} trigger="Options">
      <input />
    </Collapsible>
  );
  await render(view(true));
  const button = host.querySelector('button');
  const input = host.querySelector('input');
  assert.ok(button && input);
  input.focus();
  await act(async () => button.click());
  assert.equal(document.activeElement, input);
  await render(view(false));
  assert.equal(document.activeElement, button);
  assert.deepEqual(changes, [false]);
  await assert.rejects(render(<Collapsible trigger="Options" />), /cannot switch/);
});

function DisclosureParts({
  trigger,
  panel,
  changes,
  disabled = false,
}: {
  trigger: React.Ref<HTMLButtonElement>;
  panel: React.Ref<HTMLDivElement>;
  changes: boolean[];
  disabled?: boolean;
}) {
  const state = useCollapsible({ disabled, onOpenChange: (next) => changes.push(next) });
  return (
    <>
      <CollapsibleTrigger
        ref={trigger}
        collapsible={state}
        onClick={(event) => event.preventDefault()}
      >
        Toggle
      </CollapsibleTrigger>
      <button
        type="button"
        onClick={() => {
          state.show();
          state.show();
          state.toggle();
          state.close();
        }}
      >
        Sequence
      </button>
      <CollapsibleContent ref={panel} collapsible={state}>
        Note
      </CollapsibleContent>
    </>
  );
}

test('explicit Collapsible parts forward refs, honor cancellation and read consecutive actions in one turn', async () => {
  const changes: boolean[] = [];
  const trigger = createRef<HTMLButtonElement>();
  const panel = createRef<HTMLDivElement>();
  await render(<DisclosureParts panel={panel} trigger={trigger} changes={changes} />);
  assert.equal(trigger.current, host.querySelector('button'));
  assert.ok(panel.current?.hidden);
  const sequence = host.querySelectorAll('button')[1];
  assert.ok(sequence);
  await act(async () => trigger.current?.click());
  assert.deepEqual(changes, []);
  await act(async () => sequence.click());
  assert.deepEqual(changes, [true, false]);
  await render(<DisclosureParts panel={panel} trigger={trigger} changes={changes} disabled />);
  await act(async () => sequence.click());
  assert.deepEqual(changes, [true, false]);
});

test('a collapse restores focus inside a shadow root without moving focus from outside', async () => {
  const outside = document.createElement('button');
  const container = document.createElement('div');
  host.after(outside, container);
  const shadow = container.attachShadow({ mode: 'open' });
  const view = (open: boolean) => (
    <Portal container={shadow}>
      <Collapsible open={open} trigger="Settings" onOpenChange={() => {}}>
        <input />
      </Collapsible>
    </Portal>
  );
  try {
    await render(view(true));
    shadow.querySelector('input')?.focus();
    await render(view(false));
    assert.equal(shadow.activeElement, shadow.querySelector('button'));
    await render(view(true));
    outside.focus();
    await render(view(false));
    assert.equal(document.activeElement, outside);
  } finally {
    outside.remove();
    container.remove();
  }
});

test('Steps computes progress from stable keys and order and validates the current step', async () => {
  const items = [
    { value: 'a', label: 'A' },
    { value: 'b', label: 'B', description: 'Check' },
    { value: 'c', label: 'C' },
  ];
  await render(<StyledSteps current="b" items={items} orientation="vertical" />);
  assert.equal(host.querySelector('ol')?.dataset.orientation, 'vertical');
  assert.deepEqual(
    Array.from(host.querySelectorAll('li'), (item) => item.dataset.state),
    ['complete', 'current', 'upcoming'],
  );
  assert.equal(host.querySelectorAll('[aria-current=step]').length, 1);
  assert.equal(host.querySelector('[aria-current=step] [data-description]')?.textContent, 'Check');
  await render(<StyledSteps current="b" items={[...items].reverse()} />);
  assert.equal(host.querySelector('ol')?.dataset.orientation, 'horizontal');
  assert.equal(host.querySelectorAll('li')[0]?.dataset.state, 'complete');
  assert.throws(() => renderToString(<Steps items={items} current="missing" />), /current/);
  assert.throws(
    () => renderToString(<Steps items={[...items, ...items]} current="a" />),
    /Duplicate/,
  );
});

test('EmptyState keeps the illustration decorative and renders consumer actions unchanged', async () => {
  let clicks = 0;
  const ref = createRef<HTMLDivElement>();
  await render(
    <EmptyState title="No results" ref={ref} icon="?" description="Remove a filter">
      <button type="button" onClick={() => clicks++}>
        Clear
      </button>
    </EmptyState>,
  );
  assert.equal(ref.current?.querySelector('[aria-hidden=true]')?.textContent, '?');
  await act(async () => ref.current?.querySelector('button')?.click());
  assert.equal(clicks, 1);
});
