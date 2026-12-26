import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeader,
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  Portal,
  useCalendar,
  useDatePicker,
} from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { ServerCalendar } from './fixtures/ssr-calendar';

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
function button(label: string, scope: ParentNode = host) {
  const node = scope.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);
  assert.ok(node, label);
  return node;
}
async function key(key: string, shiftKey = false) {
  const event = new window.KeyboardEvent('keydown', {
    key,
    shiftKey,
    bubbles: true,
    cancelable: true,
  });
  await act(async () => {
    document.activeElement?.dispatchEvent(event);
  });
  assert.ok(event.defaultPrevented, key);
}
function focused() {
  return document.activeElement?.getAttribute('aria-label');
}
test('calendar renders leap days, native buttons and one tab stop, with Monday or Sunday first', async () => {
  const changes: string[] = [];
  const view = (start: 0 | 1) => (
    <Calendar
      weekStartsOn={start}
      defaultMonth="2028-02"
      today="2028-02-13"
      onValueChange={(next) => changes.push(next)}
    />
  );
  await render(view(1));
  assert.equal(host.querySelector('th')?.textContent, '一');
  assert.equal(host.querySelectorAll('td button').length, 29);
  assert.equal(host.querySelectorAll('td button[tabindex="0"]').length, 1);
  assert.equal(button('2028-02-13').getAttribute('aria-current'), 'date');
  assert.equal(button('2028-02-29').dataset.uiMotion, undefined);
  await act(async () => button('2028-02-29').click());
  await act(async () => button('2028-02-29').click());
  assert.deepEqual(changes, ['2028-02-29']);
  assert.equal(button('2028-02-29').closest('td')?.getAttribute('aria-selected'), 'true');
  await render(view(0));
  assert.equal(host.querySelector('th')?.textContent, '日');
  assert.equal(host.querySelector('tr:nth-child(1) td:nth-child(3) button')?.textContent, '1');
});

test('keyboard moves focus across months and years before selection, clamps to bounds and preserves leap days', async () => {
  const changes: string[] = [];
  await render(
    <Calendar
      min="2028-01-31"
      max="2029-03-05"
      defaultValue="2028-01-31"
      onValueChange={(next) => changes.push(next)}
    />,
  );
  button('2028-01-31').focus();
  await key('ArrowLeft');
  assert.equal(focused(), '2028-01-31');
  await key('PageDown');
  assert.equal(focused(), '2028-02-29');
  await key('PageDown', true);
  assert.equal(focused(), '2029-02-28');
  await key('ArrowRight');
  assert.equal(focused(), '2029-03-01');
  await key('Home');
  assert.equal(focused(), '2029-02-26');
  await key('End');
  assert.equal(focused(), '2029-03-04');
  await key('ArrowDown');
  assert.equal(focused(), '2029-03-05');
  await key('ArrowUp');
  assert.equal(focused(), '2029-02-26');
  assert.deepEqual(changes, []);
  await act(async () => button('2029-02-26').click());
  assert.deepEqual(changes, ['2029-02-26']);
});

test('unavailable days remain discoverable, while disabled controls, range, step and readOnly block changes', async () => {
  const changes: string[] = [];
  const view = (locked: 'readOnly' | 'disabled' | null) => (
    <Calendar
      min="2027-03-03"
      max="2027-03-31"
      step={7}
      defaultMonth="2027-03"
      isDateDisabled={(day) => day === '2027-03-10'}
      disabled={locked === 'disabled'}
      readOnly={locked === 'readOnly'}
      onValueChange={(next) => changes.push(next)}
    />
  );
  await render(view(null));
  assert.ok(button('上个月').disabled && button('下个月').disabled);
  for (const day of ['02', '04', '10']) {
    const node = button(`2027-03-${day}`);
    assert.equal(node.getAttribute('aria-disabled'), 'true');
    await act(async () => node.click());
  }
  await render(view('readOnly'));
  await act(async () => button('2027-03-17').click());
  await render(view('disabled'));
  assert.ok(button('2027-03-17').disabled);
  assert.deepEqual(changes, []);
});

function Parts({ log }: { log: string[] }) {
  const calendar = useCalendar({ value: '2028-02-28', onValueChange: (next) => log.push(next) });
  return (
    <>
      <CalendarHeader calendar={calendar} />
      <CalendarGrid calendar={calendar} />
      <CalendarDay calendar={calendar} day="2028-02-27" onClick={(event) => event.preventDefault()}>
        Cancel
      </CalendarDay>
      <button
        type="button"
        onClick={() => {
          calendar.changeMonth(1);
          calendar.changeMonth(1);
        }}
      >
        Two months
      </button>
      <output>{calendar.month}</output>
    </>
  );
}
test('independent parts and direct hook actions respect cancellation, controlled rejection and sequential navigation', async () => {
  const log: string[] = [];
  await render(<Parts log={log} />);
  const buttons = host.querySelectorAll('button');
  await act(async () => buttons[buttons.length - 2]?.click());
  await act(async () => button('2028-02-29').click());
  assert.deepEqual(log, ['2028-02-29']);
  assert.ok(button('2028-02-28').hasAttribute('data-selected'));
  await act(async () => buttons[buttons.length - 1]?.click());
  assert.equal(host.querySelector('output')?.value, '2028-04');
});

test('picker uses the Portal, focuses a day, returns focus after selecting, clearing and Escape, and resets its form', async () => {
  const ref = createRef<HTMLButtonElement>();
  const log: string[] = [];
  await render(
    <form>
      <DatePicker
        ref={ref}
        name="day"
        label="日期"
        defaultValue="2028-02-28"
        onValueChange={(next) => log.push(next)}
      />
    </form>,
  );
  const trigger = ref.current;
  const form = trigger?.form;
  assert.ok(trigger && form);
  const panel = document.getElementById(trigger.getAttribute('aria-controls') ?? '');
  assert.ok(panel?.hidden && !host.contains(panel));
  await act(async () => trigger.click());
  assert.equal(focused(), '2028-02-28');
  await key('ArrowRight');
  assert.equal(focused(), '2028-02-29');
  await act(async () => button('2028-02-29', panel).click());
  assert.ok(panel.hidden);
  assert.equal(document.activeElement, trigger);
  assert.equal(new window.FormData(form).get('day'), '2028-02-29');
  await act(async () => trigger.click());
  await key('PageDown');
  await key('Escape');
  assert.equal(document.activeElement, trigger);
  await act(async () => trigger.click());
  assert.equal(focused(), '2028-02-29');
  const clear = Array.from(panel.querySelectorAll('button')).find((b) => b.textContent === '清空');
  assert.ok(clear);
  await act(async () => clear.click());
  assert.equal(trigger.textContent, '请选择日期');
  await act(async () => form.reset());
  assert.equal(trigger.textContent, '2028-02-28');
  assert.deepEqual(log, ['2028-02-29', '']);
  await act(async () => root?.unmount());
  root = undefined;
  assert.ok(!document.body.contains(panel));
});

function PickerParts({ log }: { log: string[] }) {
  const picker = useDatePicker({
    value: '2028-02-28',
    open: true,
    onValueChange: (next) => log.push(next),
    onOpenChange: (next) => log.push(String(next)),
  });
  return (
    <>
      <DatePickerTrigger picker={picker} label="Date" />
      <Portal container={host}>
        <DatePickerContent picker={picker} label="Date" />
      </Portal>
    </>
  );
}
test('a controlled parent may reject both date and visibility changes', async () => {
  const log: string[] = [];
  await render(<PickerParts log={log} />);
  await act(async () => button('2028-02-29').click());
  assert.deepEqual(log, ['2028-02-29', 'false']);
  assert.ok(button('2028-02-28').hasAttribute('data-selected'));
  assert.equal(host.querySelector('[aria-haspopup]')?.getAttribute('aria-expanded'), 'true');
});

test('reselecting or revisiting a controlled date discards stale keyboard navigation', async () => {
  const view = (value: string) => <Calendar value={value} onValueChange={() => {}} />;
  await render(view('2028-02-28'));
  button('2028-02-28').focus();
  await key('ArrowRight');
  assert.equal(button('2028-02-29').tabIndex, 0);
  await act(async () => button('2028-02-28').click());
  assert.equal(button('2028-02-28').tabIndex, 0);
  button('2028-02-28').focus();
  await key('PageDown');
  await render(view('2028-04-01'));
  await render(view('2028-02-28'));
  assert.equal(button('2028-02-28').tabIndex, 0);
});

test('external form association respects cancelled reset and disabled date pickers', async () => {
  const view = (disabled: boolean) => (
    <>
      <form id="visit" />
      <DatePicker
        label="Date"
        form="visit"
        name="date"
        defaultValue="2028-02-28"
        disabled={disabled}
      />
    </>
  );
  await render(view(false));
  const form = host.querySelector('form');
  assert.ok(form);
  await act(async () => button('Date，2028-02-28').click());
  await act(async () => button('2028-02-29', document).click());
  const read = () => new window.FormData(form).get('date');
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  await act(async () => form.reset());
  assert.equal(read(), '2028-02-29');
  await act(async () => form.reset());
  assert.equal(read(), '2028-02-28');
  await render(view(true));
  assert.ok(button('Date，2028-02-28').disabled);
  assert.equal(read(), null);
});

test('calendar arithmetic handles the first and last supported years without wrapping', async () => {
  await render(<Calendar value="0001-01-01" onValueChange={() => {}} />);
  assert.ok(button('上个月').disabled);
  button('0001-01-01').focus();
  await key('PageUp');
  assert.equal(focused(), '0001-01-01');
  await render(<Calendar value="9999-12-31" onValueChange={() => {}} />);
  button('9999-12-31').focus();
  await key('ArrowRight');
  assert.equal(focused(), '9999-12-31');
  assert.ok(button('下个月').disabled);
  await assert.rejects(render(<Calendar key="new" defaultMonth="2028-13" />), /YYYY-MM/);
});

test('SSR and hydration reuse calendar, trigger and form nodes and focus the initially open portal', async () => {
  const server = Bun.spawnSync([process.execPath, `${import.meta.dir}/fixtures/ssr-calendar.tsx`], {
    env: { ...process.env, TZ: 'Pacific/Kiritimati' },
  });
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const day = button('2028-02-29');
  const localGrid = host.querySelector('#local-calendar [role="grid"]');
  assert.ok(localGrid);
  assert.equal(localGrid.querySelector('td'), null);
  const trigger = host.querySelector('button[aria-haspopup]');
  const input = host.querySelector('input');
  assert.ok(input && trigger);
  assert.equal(host.querySelector('[role=dialog]'), null);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerCalendar />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.equal(day, button('2028-02-29'));
    assert.ok(host.contains(localGrid));
    assert.ok(localGrid.querySelector('button[aria-current="date"][tabindex="0"]'));
    assert.ok(host.contains(trigger) && host.contains(input));
    assert.equal(focused(), '2028-03-01');
    await key('Escape');
    assert.equal(document.activeElement, trigger);
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
  } finally {
    warnings.mockRestore();
  }
});
