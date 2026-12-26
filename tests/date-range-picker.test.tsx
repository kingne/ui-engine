import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { type DateRange, DateRangePicker, Portal, useDateRangePicker } from '@kingne/ui-engine-react';
import { DateRangePickerContent, DateRangePickerTrigger } from '@kingne/ui-engine-react/ui';
import { act, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { ServerDateRangePicker } from './fixtures/ssr-date-range-picker';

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

function trigger() {
  const button = host.querySelector<HTMLButtonElement>('button[aria-haspopup="dialog"]');
  assert.ok(button);
  return button;
}

function panel() {
  const dialog = document.getElementById(trigger().getAttribute('aria-controls') ?? '');
  assert.ok(dialog);
  return dialog;
}

function day(date: string) {
  const button = panel().querySelector<HTMLButtonElement>(`button[aria-label="${date}"]`);
  assert.ok(button, date);
  return button;
}

function action(text: string) {
  const button = Array.from(panel().querySelectorAll('button')).find((b) => b.textContent === text);
  assert.ok(button, text);
  return button;
}

async function click(button: HTMLButtonElement) {
  await act(async () => button.click());
}

async function key(key: string) {
  const event = new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  await act(async () => {
    document.activeElement?.dispatchEvent(event);
  });
  assert.ok(event.defaultPrevented, key);
}

function submitted() {
  const form = trigger().form;
  assert.ok(form);
  return new window.FormData(form).getAll('stay');
}

test('the first click stays provisional, a reverse range commits once and the same day is valid', async () => {
  const events: (DateRange | null | boolean)[] = [];
  await render(
    <form>
      <DateRangePicker
        label="Stay"
        name="stay"
        defaultMonth="2028-02"
        onValueChange={(value) => events.push(value)}
        onOpenChange={(open) => events.push(open)}
      />
    </form>,
  );
  await click(trigger());
  assert.ok(!host.contains(panel()) && !panel().hidden);
  await click(day('2028-02-29'));
  assert.equal(trigger().textContent, '请选择日期范围');
  assert.deepEqual(submitted(), []);
  assert.deepEqual(events, [true]);
  await click(day('2028-02-27'));
  assert.deepEqual(events, [true, ['2028-02-27', '2028-02-29'], false]);
  assert.deepEqual(submitted(), ['2028-02-27', '2028-02-29']);
  assert.equal(trigger().textContent, '2028-02-27 至 2028-02-29');
  assert.equal(document.activeElement, trigger());
  await click(trigger());
  assert.equal(panel().querySelectorAll('td[aria-selected="true"]').length, 3);
  assert.ok(day('2028-02-27').hasAttribute('data-range-start'));
  assert.ok(day('2028-02-29').hasAttribute('data-range-end'));
  await click(day('2028-02-28'));
  assert.deepEqual(submitted(), ['2028-02-27', '2028-02-29']);
  await click(day('2028-02-28'));
  assert.deepEqual(submitted(), ['2028-02-28', '2028-02-28']);
  assert.deepEqual(events.slice(-3), [true, ['2028-02-28', '2028-02-28'], false]);
});

test('limits and blocked dates prevent invalid endpoints and spans without discarding the start', async () => {
  const changes: (DateRange | null)[] = [];
  await render(
    <DateRangePicker
      label="Stay"
      defaultOpen
      defaultMonth="2028-02"
      min="2028-02-05"
      max="2028-02-25"
      isDateDisabled={(date) => date === '2028-02-14'}
      onValueChange={(value) => changes.push(value)}
    />,
  );
  assert.ok(day('2028-02-04').disabled && day('2028-02-26').disabled);
  assert.equal(day('2028-02-14').getAttribute('aria-disabled'), 'true');
  await click(day('2028-02-04'));
  await click(day('2028-02-12'));
  await click(day('2028-02-14'));
  await click(day('2028-02-16'));
  assert.deepEqual(changes, []);
  assert.ok(!panel().hidden);
  assert.ok(panel().querySelector('[role=status][data-blocked]'));
  assert.ok(day('2028-02-12').hasAttribute('data-range-start'));
  await click(day('2028-02-13'));
  assert.deepEqual(changes, [['2028-02-12', '2028-02-13']]);
});

test('Escape cancels a partial range and arrow navigation can complete a range across leap day', async () => {
  const changes: (DateRange | null)[] = [];
  await render(
    <DateRangePicker
      label="Stay"
      defaultOpen
      defaultValue={['2028-02-25', '2028-02-26']}
      onValueChange={(value) => changes.push(value)}
    />,
  );
  await click(day('2028-02-11'));
  await key('Escape');
  assert.equal(document.activeElement, trigger());
  assert.equal(trigger().textContent, '2028-02-25 至 2028-02-26');
  await click(trigger());
  await click(day('2028-02-28'));
  assert.deepEqual(changes, []);
  await act(async () => day('2028-02-28').focus());
  await key('ArrowRight');
  assert.equal(document.activeElement, day('2028-02-29'));
  await key('ArrowRight');
  assert.equal(document.activeElement, day('2028-03-01'));
  await key('ArrowRight');
  await click(day('2028-03-02'));
  assert.deepEqual(changes, [['2028-02-28', '2028-03-02']]);
  assert.equal(trigger().textContent, '2028-02-28 至 2028-03-02');
  assert.equal(document.activeElement, trigger());
});

test('shortcuts respect disabled ranges, replace unfinished input and reset to the original form values', async () => {
  const initial: DateRange = ['2028-02-01', '2028-02-02'];
  const week: DateRange = ['2028-02-07', '2028-02-13'];
  const changes: (DateRange | null)[] = [];
  await render(
    <form>
      <DateRangePicker
        label="Stay"
        name="stay"
        defaultOpen
        defaultValue={initial}
        isDateDisabled={(date) => date === '2028-02-15'}
        shortcuts={[
          { label: 'Locked', value: ['2028-02-03', '2028-02-04'], disabled: true },
          { label: 'Unavailable', value: ['2028-02-14', '2028-02-16'] },
          { label: 'Week', value: week },
        ]}
        onValueChange={(value) => changes.push(value)}
      />
    </form>,
  );
  const form = trigger().form;
  assert.ok(form);
  await click(action('Locked'));
  await click(action('Unavailable'));
  assert.deepEqual(changes, []);
  assert.ok(!panel().hidden);
  await click(day('2028-02-05'));
  await click(action('Week'));
  assert.deepEqual(submitted(), week);
  assert.ok(panel().hidden);
  await click(trigger());
  await click(action('清空'));
  assert.deepEqual(submitted(), []);
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  await act(async () => form.reset());
  assert.deepEqual(submitted(), []);
  await act(async () => form.reset());
  assert.deepEqual(submitted(), initial);
  assert.deepEqual(changes, [week, null]);
});

test('a parent can reject the range and the close request independently', async () => {
  const events: (DateRange | null | boolean)[] = [];
  const view = (open: boolean, value: DateRange) => (
    <DateRangePicker
      label="Stay"
      open={open}
      value={value}
      onValueChange={(next) => events.push(next)}
      onOpenChange={(next) => events.push(next)}
    />
  );
  const initial: DateRange = ['2028-02-01', '2028-02-03'];
  const next: DateRange = ['2028-02-06', '2028-02-08'];
  await render(view(true, initial));
  await click(day(next[0]));
  await click(day(next[1]));
  assert.deepEqual(events, [next, false]);
  assert.equal(trigger().textContent, '2028-02-01 至 2028-02-03');
  assert.ok(!panel().hidden);
  await render(view(true, next));
  assert.equal(trigger().textContent, '2028-02-06 至 2028-02-08');
  assert.ok(!panel().hidden);
  await render(view(false, next));
  assert.ok(panel().hidden);
  assert.deepEqual(events, [next, false]);
});

test('closing after a rejected cross-month change restores focus to the trigger', async () => {
  const previous: DateRange = ['2028-02-01', '2028-02-04'];
  await render(
    <DateRangePicker label="Stay" value={previous} onValueChange={() => {}} defaultOpen />,
  );
  await click(day('2028-02-29'));
  day('2028-02-29').focus();
  await key('ArrowRight');
  await click(day('2028-03-01'));
  assert.ok(panel().hidden);
  assert.equal(trigger().textContent, previous.join(' 至 '));
  assert.ok(document.activeElement === trigger());
});

function Parts({ cancel }: { cancel: boolean }) {
  const picker = useDateRangePicker({ defaultMonth: '2028-02' });
  return (
    <>
      <DateRangePickerTrigger
        picker={picker}
        label="Stay"
        data-ui-motion="none"
        onClick={(event) => {
          if (cancel) event.preventDefault();
        }}
      >
        Choose
      </DateRangePickerTrigger>
      <Portal container={host}>
        <DateRangePickerContent picker={picker} label="Stay" data-ui-motion="custom" />
      </Portal>
      <DateRangePicker label="Separate" defaultMonth="2028-02" />
    </>
  );
}

test('independent parts honor trigger cancellation, custom portals, motion overrides and instance boundaries', async () => {
  await render(<Parts cancel />);
  await click(trigger());
  assert.ok(panel().hidden && host.contains(panel()));
  assert.equal(panel().dataset.uiMotion, 'custom');
  assert.equal(trigger().dataset.uiMotion, 'none');
  await render(<Parts cancel={false} />);
  await click(trigger());
  assert.equal(panel().querySelector('table')?.getAttribute('aria-multiselectable'), 'true');
  await click(day('2028-02-10'));
  await click(day('2028-02-11'));
  assert.equal(trigger().getAttribute('aria-label'), 'Stay，2028-02-10 至 2028-02-11');
  assert.equal(trigger().textContent, 'Choose');
  const other = host.querySelector('button[aria-label^="Separate"]');
  assert.equal(other?.textContent, '请选择日期范围');
  assert.ok(!other?.hasAttribute('data-ui-motion'));
});

function Actions({ changes }: { changes: (DateRange | null)[] }) {
  const picker = useDateRangePicker({
    onValueChange(next) {
      changes.push(next && [...next]);
      if (next) Object.assign(next, { 0: '2000-01-01' });
    },
    isDateDisabled: (date) => date === '2028-02-14',
  });
  return (
    <button
      type="button"
      onClick={() => {
        picker.select('2028-02-27');
        picker.select('2028-02-29');
        picker.selectRange(['2028-02-27', '2028-02-29']);
        picker.selectRange(['2028-02-01', '2028-02-28']);
        picker.selectRange(['2028-02-31', '2028-03-02']);
        picker.clear();
        picker.clear();
        picker.select('9999-12-31');
        picker.select('9999-12-31');
      }}
    >
      {picker.value?.join('/')}
    </button>
  );
}

test('hook actions read consecutive writes, skip invalid and equivalent ranges and isolate callback arrays', async () => {
  const changes: (DateRange | null)[] = [];
  await render(<Actions changes={changes} />);
  const button = host.querySelector('button');
  assert.ok(button);
  await click(button);
  assert.deepEqual(changes, [['2028-02-27', '2028-02-29'], null, ['9999-12-31', '9999-12-31']]);
  assert.equal(button.textContent, '9999-12-31/9999-12-31');
});

test('changing parent values or restrictions discards a stale start, equivalent values keep it', async () => {
  const changes: (DateRange | null)[] = [];
  const view = (start: string, blocked?: string) => (
    <DateRangePicker
      label="Stay"
      defaultOpen
      value={[start, '2028-02-28']}
      isDateDisabled={(date) => date === blocked}
      onValueChange={(next) => changes.push(next)}
    />
  );
  await render(view('2028-02-01'));
  await click(day('2028-02-05'));
  await render(view('2028-02-02'));
  await click(day('2028-02-07'));
  await render(view('2028-02-02', '2028-02-07'));
  await click(day('2028-02-09'));
  await render(view('2028-02-02', '2028-02-07'));
  await click(day('2028-02-10'));
  assert.deepEqual(changes, [['2028-02-09', '2028-02-10']]);
});

test('read-only and disabled ranges cannot change through dates, shortcuts or clear', async () => {
  const initial: DateRange = ['2028-02-01', '2028-02-02'];
  const changes: (DateRange | null)[] = [];
  const view = (disabled: boolean) => (
    <form>
      <DateRangePicker
        label="Stay"
        name="stay"
        defaultOpen
        defaultValue={initial}
        disabled={disabled}
        readOnly={!disabled}
        onValueChange={(v) => changes.push(v)}
        shortcuts={[{ label: 'Week', value: ['2028-02-07', '2028-02-13'] }]}
      />
    </form>
  );
  await render(view(false));
  await click(day('2028-02-07'));
  await click(day('2028-02-08'));
  assert.ok(action('Week').disabled && action('清空').disabled);
  assert.deepEqual(submitted(), initial);
  await render(view(true));
  assert.ok(trigger().disabled && day('2028-02-07').disabled);
  assert.deepEqual(submitted(), []);
  assert.deepEqual(changes, []);
});

test('invalid dates, reversed initial values and switching ownership are rejected', async () => {
  for (const start of ['2027-02-29', '2028-03-01']) {
    assert.throws(
      () => renderToString(<DateRangePicker label="Stay" defaultValue={[start, '2028-02-29']} />),
      /YYYY-MM-DD/,
    );
  }
  await render(<DateRangePicker label="Stay" />);
  await assert.rejects(
    render(<DateRangePicker label="Stay" value={null} onValueChange={() => {}} />),
    /cannot switch/,
  );
});

test('SSR renders both submitted values and hydration reuses them with a working calendar portal', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-date-range-picker.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const original = trigger();
  const inputs = host.querySelectorAll('input[name="stay"]');
  assert.equal(inputs.length, 2);
  assert.deepEqual(submitted(), ['2028-02-27', '2028-02-29']);
  assert.equal(host.querySelector('[role=dialog]'), null);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(
        host,
        <StrictMode>
          <ServerDateRangePicker />
        </StrictMode>,
        {
          onRecoverableError: (error) => errors.push(error),
        },
      );
    });
    assert.equal(trigger(), original);
    assert.ok(Array.from(inputs).every((input) => host.contains(input)));
    const dialog = panel();
    assert.ok(!dialog.hidden && dialog.contains(document.activeElement));
    assert.equal(day('2028-02-28').closest('td')?.getAttribute('aria-selected'), 'true');
    await click(day('2028-02-10'));
    await click(day('2028-02-11'));
    assert.deepEqual(submitted(), ['2028-02-10', '2028-02-11']);
    assert.equal(document.activeElement, original);
    await act(async () => root?.unmount());
    root = undefined;
    assert.equal(dialog.isConnected, false);
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
  } finally {
    warnings.mockRestore();
  }
});
