import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { Accordion, AccordionPanel, AccordionTrigger, useAccordion } from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import {
  Accordion as StyledAccordion,
  AccordionPanel as StyledPanel,
  AccordionTrigger as StyledTrigger,
} from '../registry/ui/accordion';
import { ServerAccordion } from './fixtures/ssr-accordion';

const items = [
  { value: 'a', label: 'First', content: <input type="checkbox" aria-label="Draft" /> },
  { value: 'b', label: 'Second', content: 'Two', disabled: true },
  { value: 'c', label: 'Third', content: 'Three' },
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

async function key(input: HTMLButtonElement, key: string, modifiers?: KeyboardEventInit) {
  const event = new window.KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...modifiers,
  });
  await act(async () => {
    input.dispatchEvent(event);
  });
  return event.defaultPrevented;
}

function openLabels() {
  return Array.from(host.querySelectorAll('[aria-expanded="true"]'), (node) => node.textContent);
}

test('single expansion links headings and panels, preserves content and never submits a form', async () => {
  const log: string[][] = [];
  await render(
    <form>
      <Accordion
        items={items}
        headingLevel={4}
        defaultValue={['a']}
        onValueChange={(next) => log.push(next)}
      />
    </form>,
  );
  const [a, b, c] = host.querySelectorAll('h4 button');
  const draft = host.querySelector('input');
  const [first, , third] = host.querySelectorAll<HTMLDivElement>('[role="region"]');
  assert.ok(
    a instanceof window.HTMLButtonElement &&
      b instanceof window.HTMLButtonElement &&
      c instanceof window.HTMLButtonElement &&
      draft &&
      first &&
      third,
  );
  assert.equal(a.type, 'button');
  assert.equal(a.getAttribute('aria-controls'), first.id);
  assert.equal(first.getAttribute('aria-labelledby'), a.id);
  assert.ok(!first.hidden && third.hidden && b.disabled);
  assert.equal(host.querySelector('[data-ui-motion]'), null);
  draft.checked = true;
  await act(async () => b.click());
  await act(async () => c.click());
  assert.ok(first.hidden && !third.hidden);
  assert.deepEqual(openLabels(), ['Third']);
  await act(async () => c.click());
  assert.deepEqual(openLabels(), []);
  await act(async () => a.click());
  assert.equal(host.querySelector('input')?.checked, true);
  assert.deepEqual(log, [['c'], [], ['a']]);
});

test('arrows wrap past disabled buttons and move focus without changing expansion', async () => {
  await render(
    <>
      <Accordion items={items} />
      <Accordion items={items} defaultValue={['c']} />
    </>,
  );
  const [a, b, c, other] = host.querySelectorAll('button');
  assert.ok(a && b && c && other && a.id !== other.id);
  assert.equal(a.tabIndex, 0);
  assert.equal(c.tabIndex, 0);
  a.focus();
  assert.equal(await key(a, 'ArrowDown', { altKey: true }), false);
  assert.equal(await key(a, 'Enter'), false);
  assert.equal(await key(a, ' '), false);
  assert.equal(await key(a, 'ArrowDown'), true);
  assert.ok(document.activeElement === c);
  await key(c, 'ArrowDown');
  assert.ok(document.activeElement === a);
  await key(a, 'ArrowUp');
  assert.ok(document.activeElement === c);
  await key(c, 'Home');
  assert.ok(document.activeElement === a);
  await key(a, 'End');
  assert.ok(document.activeElement === c);
  assert.deepEqual(openLabels(), ['Third']);
});

test('controlled requests can be declined and an external close returns focus from hidden content', async () => {
  const log: string[][] = [];
  const view = (value: string[], disabled = false) => (
    <Accordion
      disabled={disabled}
      items={items}
      value={value}
      onValueChange={(next) => log.push(next)}
    />
  );
  await render(view(['a']));
  const [a, , c] = host.querySelectorAll('button');
  const draft = host.querySelector('input');
  assert.ok(a && c && draft);
  await act(async () => c.click());
  assert.deepEqual(openLabels(), ['First']);
  draft.focus();
  await render(view(['c']));
  assert.ok(document.activeElement === a);
  assert.deepEqual(openLabels(), ['Third']);
  await render(view(['c'], true));
  await act(async () => c.click());
  assert.ok(a.disabled && c.disabled);
  assert.deepEqual(log, [['c']]);
});

test('multiple mode orders changes, ignores duplicate defaults and prunes removed local items', async () => {
  const log: string[][] = [];
  const view = (options: typeof items, multiple = true) => (
    <Accordion
      items={options}
      multiple={multiple}
      defaultValue={['c', 'missing', 'c']}
      onValueChange={(next) => {
        log.push([...next]);
        next.length = 0;
      }}
    />
  );
  await render(view(items));
  const [a, , c] = host.querySelectorAll('button');
  assert.ok(a && c);
  await act(async () => a.click());
  assert.deepEqual(openLabels(), ['First', 'Third']);
  await render(view(items.slice(1)));
  await render(view(items));
  assert.deepEqual(openLabels(), ['Third']);
  await act(async () => host.querySelector('button')?.click());
  await render(view(items, false));
  await render(view(items));
  assert.deepEqual(openLabels(), ['First']);
  assert.deepEqual(log, [
    ['a', 'c'],
    ['a', 'c'],
  ]);
  assert.throws(() => renderToString(view([...items, ...items])), /Duplicate accordion value/);
});

function Parts({
  trigger,
  panel,
  cancel,
}: {
  trigger: React.RefObject<HTMLButtonElement | null>;
  panel: React.RefObject<HTMLDivElement | null>;
  cancel: boolean;
}) {
  const accordion = useAccordion({ items });
  return (
    <>
      <h3>
        <AccordionTrigger
          accordion={accordion}
          value="a"
          ref={trigger}
          onClick={(e) => {
            if (cancel) e.preventDefault();
          }}
          onKeyDown={(e) => {
            if (cancel) e.preventDefault();
          }}
        >
          First
        </AccordionTrigger>
      </h3>
      <h3>
        <AccordionTrigger accordion={accordion} value="c">
          Third
        </AccordionTrigger>
      </h3>
      <aside>
        <AccordionPanel accordion={accordion} value="a" ref={panel} />
        <AccordionPanel accordion={accordion} value="c" />
      </aside>
    </>
  );
}

test('explicit parts share refs and relationships across containers and honor canceled events', async () => {
  const trigger = createRef<HTMLButtonElement>();
  const panel = createRef<HTMLDivElement>();
  await render(<Parts trigger={trigger} panel={panel} cancel />);
  const a = trigger.current;
  const first = panel.current;
  assert.ok(a && first && a.getAttribute('aria-controls') === first.id);
  a.focus();
  await key(a, 'End');
  await act(async () => a.click());
  assert.ok(document.activeElement === a && first.hidden);
  await render(<Parts trigger={trigger} panel={panel} cancel={false} />);
  await act(async () => a.click());
  assert.ok(!first.hidden);
  await key(a, 'End');
  assert.equal(document.activeElement?.textContent, 'Third');
});

function Custom({ log }: { log: string[][] }) {
  const accordion = useAccordion({ items, multiple: true, onValueChange: (v) => log.push(v) });
  return (
    <>
      <button
        {...accordion.getTriggerAttributes('a')}
        onClick={() => {
          for (const key of ['b', 'unknown', 'c', 'a', 'c']) accordion.toggle(key);
        }}
      >
        Custom
      </button>
      <div {...accordion.getPanelAttributes('a')}>{accordion.value.join(',')}</div>
    </>
  );
}

test('hook-only actions see the latest state within a turn and skip disabled or missing keys', async () => {
  const log: string[][] = [];
  await render(<Custom log={log} />);
  await act(async () => host.querySelector('button')?.click());
  assert.deepEqual(log, [['c'], ['a', 'c'], ['a']]);
  assert.equal(host.querySelector('[role="region"]:not([hidden])')?.textContent, 'a');
});

function StyledParts({ motion }: { motion?: string }) {
  const accordion = useAccordion({ items });
  const props = motion === undefined ? {} : { 'data-ui-motion': motion };
  return (
    <>
      <StyledAccordion items={items} {...props} />
      <StyledTrigger accordion={accordion} value="a" {...props}>
        First
      </StyledTrigger>
      <StyledPanel accordion={accordion} value="a" {...props} />
    </>
  );
}

test('registry styles support independent motion defaults and overrides', async () => {
  const motions = () =>
    Array.from(
      host.querySelectorAll<HTMLElement>('[data-ui-motion]'),
      (node) => node.dataset.uiMotion,
    );
  await render(<StyledParts />);
  assert.deepEqual(motions(), ['accordion', 'colors', 'panel-enter']);
  for (const motion of ['none', 'custom']) {
    await render(<StyledParts motion={motion} />);
    assert.deepEqual(motions(), [motion, motion, motion]);
  }
});

test('server rendering without browser globals hydrates the original linked buttons and panels', async () => {
  const server = Bun.spawnSync([process.execPath, `${import.meta.dir}/fixtures/ssr-accordion.tsx`]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const [first, second] = host.querySelectorAll('button');
  const [one, two] = host.querySelectorAll<HTMLDivElement>('[role="region"]');
  assert.ok(first && second && one && two && one.hidden && !two.hidden);
  assert.equal(second.getAttribute('aria-controls'), two.id);
  assert.equal(one.getAttribute('aria-labelledby'), first.id);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerAccordion />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.ok(
      host.contains(first) && host.contains(second) && host.contains(one) && host.contains(two),
    );
    second.focus();
    await key(second, 'ArrowUp');
    assert.ok(document.activeElement === first);
    await act(async () => first.click());
    assert.ok(!one.hidden && two.hidden);
  } finally {
    warnings.mockRestore();
  }
});
