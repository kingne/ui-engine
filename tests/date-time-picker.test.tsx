import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { DateTimePicker, Portal, type TimeUnit, useDateTimePicker } from '@kingne/ui-engine-react';
import { DateTimePickerContent, DateTimePickerTrigger } from '@kingne/ui-engine-react/ui';
import { act, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { ServerDateTimePicker } from './fixtures/ssr-date-time-picker';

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

function action(name: string) {
  const button = Array.from(panel().querySelectorAll('button')).find(
    (b) => (b.getAttribute('aria-label') ?? b.textContent) === name,
  );
  assert.ok(button, name);
  return button;
}

function column(unit: TimeUnit) {
  const list = panel().querySelector<HTMLElement>(`[role="listbox"][data-unit="${unit}"]`);
  assert.ok(list, unit);
  return list;
}

function option(unit: TimeUnit, value: string) {
  const options = column(unit).querySelectorAll<HTMLButtonElement>('[role="option"]');
  const button = Array.from(options).find((item) => item.textContent === value);
  assert.ok(button, `${unit} ${value}`);
  return button;
}

function selected() {
  return Array.from(
    panel().querySelectorAll('[role="option"][aria-selected="true"]'),
    (node) => node.textContent,
  ).join(':');
}

async function click(button: HTMLButtonElement) {
  await act(async () => button.click());
}

async function key(key: string, repeat = false) {
  const event = new window.KeyboardEvent('keydown', {
    key,
    repeat,
    bubbles: true,
    cancelable: true,
  });
  await act(async () => {
    document.activeElement?.dispatchEvent(event);
  });
  assert.ok(event.defaultPrevented, key);
}

function submitted() {
  const form = trigger().form;
  assert.ok(form);
  return new window.FormData(form).getAll('visit');
}

test('a leap-day appointment commits once after both steps, Escape cancels the next draft', async () => {
  const events: (string | boolean)[] = [];
  await render(
    <form>
      <DateTimePicker
        label="Visit"
        name="visit"
        today="2028-02-28"
        weekStartsOn={0}
        step={900}
        onValueChange={(next) => events.push(next)}
        onOpenChange={(open) => events.push(open)}
      />
    </form>,
  );
  await click(trigger());
  const dialog = panel();
  assert.ok(!host.contains(dialog) && !dialog.hidden);
  assert.equal(dialog.querySelector('th')?.textContent, '日');
  assert.equal(action('选择日期').getAttribute('aria-pressed'), 'true');
  assert.ok(action('选择时间').disabled && action('确定').disabled);
  assert.equal(document.activeElement, action('2028-02-28'));
  await key('ArrowRight');
  assert.equal(document.activeElement, action('2028-02-29'));
  await click(action('2028-02-29'));
  assert.equal(panel(), dialog);
  assert.equal(action('选择时间').getAttribute('aria-pressed'), 'true');
  assert.equal(document.activeElement, column('hour'));
  await click(option('hour', '09'));
  await click(option('minute', '30'));
  assert.equal(selected(), '09:30');
  assert.deepEqual(submitted(), ['']);
  assert.deepEqual(events, [true]);
  await click(action('确定'));
  assert.deepEqual(events, [true, '2028-02-29T09:30', false]);
  assert.deepEqual(submitted(), ['2028-02-29T09:30']);
  assert.equal(document.activeElement, trigger());
  await click(trigger());
  await key('ArrowRight');
  assert.equal(document.activeElement, action('2028-03-01'));
  await click(action('2028-03-01'));
  await click(option('hour', '10'));
  await key('Escape');
  assert.equal(document.activeElement, trigger());
  assert.deepEqual(submitted(), ['2028-02-29T09:30']);
  await click(trigger());
  assert.equal(document.activeElement, action('2028-02-29'));
  await click(action('选择时间'));
  assert.equal(selected(), '09:30');
  assert.deepEqual(events.slice(3), [true, false, true]);
});

test('boundaries apply to the first and last dates while daily limits and step apply to every day', async () => {
  const changes: string[] = [];
  await render(
    <DateTimePicker
      label="Visit"
      defaultOpen
      defaultMonth="2028-02"
      min="2028-02-12T09:17"
      max="2028-02-14T10:15"
      minTime="09:00"
      maxTime="11:00"
      step={900}
      onValueChange={(next) => changes.push(next)}
    />,
  );
  assert.ok(action('2028-02-11').disabled && action('2028-02-15').disabled);
  await click(action('2028-02-12'));
  assert.equal(selected(), '09:30');
  assert.ok(option('minute', '15').disabled);
  await click(action('选择日期'));
  await click(action('2028-02-13'));
  assert.equal(selected(), '09:30');
  assert.ok(option('hour', '08').disabled && option('hour', '12').disabled);
  assert.deepEqual(
    Array.from(column('minute').querySelectorAll('[role=option]'), (row) => row.textContent),
    ['00', '15', '30', '45'],
  );
  await click(option('minute', '00'));
  await click(option('hour', '11'));
  assert.equal(selected(), '11:00');
  await click(action('选择日期'));
  await click(action('2028-02-14'));
  assert.equal(selected(), '09:00');
  assert.ok(option('hour', '11').disabled);
  await click(option('hour', '10'));
  assert.ok(option('minute', '30').disabled);
  await click(option('minute', '15'));
  await click(action('确定'));
  assert.deepEqual(changes, ['2028-02-14T10:15']);
});

test('an overnight daily window is intersected with both dates without changing the selected day', async () => {
  const changes: string[] = [];
  await render(
    <DateTimePicker
      label="Shift"
      defaultOpen
      defaultMonth="2028-02"
      min="2028-02-10T23:00"
      max="2028-02-11T00:45"
      minTime="22:00"
      maxTime="01:00"
      step={900}
      onValueChange={(next) => changes.push(next)}
    />,
  );
  await click(action('2028-02-10'));
  assert.equal(selected(), '23:00');
  assert.ok(option('hour', '00').disabled && option('hour', '22').disabled);
  await click(action('选择日期'));
  await click(action('2028-02-11'));
  assert.equal(selected(), '00:00');
  assert.ok(option('hour', '01').disabled && option('hour', '23').disabled);
  await click(option('minute', '45'));
  await click(action('确定'));
  assert.deepEqual(changes, ['2028-02-11T00:45']);
});

test('disabled days reject selection and a date-specific time rule rechecks the last edited time', async () => {
  const changes: string[] = [];
  await render(
    <DateTimePicker
      label="Visit"
      defaultOpen
      defaultValue="2028-02-01T09:30"
      min="2028-02-01"
      max="2028-02-29"
      minTime="09:00"
      maxTime="11:00"
      step={1800}
      isDateDisabled={(day) => day === '2028-02-02'}
      isTimeDisabled={(time, day) => day === '2028-02-04' && ['09:00', '10:30'].includes(time)}
      onValueChange={(next) => changes.push(next)}
    />,
  );
  assert.equal(action('2028-02-02').getAttribute('aria-disabled'), 'true');
  await click(action('2028-02-02'));
  await click(action('2028-02-01'));
  await click(option('hour', '10'));
  await click(action('选择日期'));
  await click(action('2028-02-03'));
  assert.equal(selected(), '10:30');
  await click(action('选择日期'));
  await click(action('2028-02-04'));
  assert.equal(selected(), '09:30');
  assert.ok(option('minute', '00').disabled);
  await click(option('hour', '10'));
  assert.equal(selected(), '10:00');
  assert.ok(option('minute', '30').disabled);
  await click(action('确定'));
  assert.deepEqual(changes, ['2028-02-04T10:00']);
});

test('time keyboard navigation skips unavailable seconds, ignores repeated Enter and restores focus', async () => {
  const changes: string[] = [];
  await render(
    <DateTimePicker
      label="Cue"
      defaultOpen
      defaultValue="2028-02-01T09:00:00"
      step={15}
      isTimeDisabled={(time) => time === '09:00:15'}
      onValueChange={(next) => changes.push(next)}
    />,
  );
  await click(action('2028-02-01'));
  await key('ArrowRight');
  await key('ArrowRight');
  assert.equal(document.activeElement, column('second'));
  await key('End');
  assert.equal(selected(), '09:00:45');
  await key('Home');
  await key('ArrowDown');
  assert.equal(selected(), '09:00:30');
  assert.equal(column('second').getAttribute('aria-activedescendant'), option('second', '30').id);
  await key('ArrowLeft');
  assert.equal(document.activeElement, column('minute'));
  await key('Enter', true);
  assert.deepEqual(changes, []);
  await key('Enter');
  assert.deepEqual(changes, ['2028-02-01T09:00:30']);
  assert.equal(document.activeElement, trigger());
});

test('a date without any available time cannot be committed and the user can pick another day', async () => {
  const changes: string[] = [];
  await render(
    <DateTimePicker
      label="Visit"
      defaultOpen
      defaultMonth="2028-02"
      minTime="10:00"
      maxTime="11:00"
      step={900}
      isTimeDisabled={(_, day) => day === '2028-02-02'}
      onValueChange={(next) => changes.push(next)}
    />,
  );
  await click(action('2028-02-02'));
  assert.equal(selected(), '');
  assert.ok(panel().querySelector('[role=status]')?.textContent);
  assert.ok(action('确定').disabled);
  await key('Enter');
  assert.ok(!panel().hidden);
  assert.deepEqual(changes, []);
  await click(action('选择日期'));
  assert.equal(document.activeElement, action('2028-02-02'));
  await click(action('2028-02-03'));
  assert.equal(panel().querySelector('[role=status]'), null);
  await click(action('确定'));
  assert.deepEqual(changes, ['2028-02-03T10:00']);
});

test('a short final window only checks seconds inside the bounds, including the last second', async () => {
  const checked = new Set<string>();
  const changes: string[] = [];
  await render(
    <DateTimePicker
      label="Visit"
      defaultMonth="2028-02"
      min="2028-02-29T23:59:57"
      max="2028-02-29T23:59:59"
      step={1}
      isTimeDisabled={(time) => {
        checked.add(time);
        return time === '23:59:58';
      }}
      onValueChange={(next) => changes.push(next)}
    />,
  );
  assert.equal(checked.size, 0);
  await click(trigger());
  assert.ok(action('选择时间').disabled && action('确定').disabled);
  await click(action('2028-02-29'));
  assert.equal(selected(), '23:59:57');
  await key('ArrowRight');
  await key('ArrowRight');
  await key('ArrowDown');
  assert.equal(selected(), '23:59:59');
  await key('Enter');
  assert.deepEqual([...checked].sort(), ['23:59:57', '23:59:58', '23:59:59']);
  assert.deepEqual(changes, ['2028-02-29T23:59:59']);
});

test('read-only browsing keeps the committed time even if the slot is now unavailable', async () => {
  await render(
    <form>
      <DateTimePicker
        label="Visit"
        name="visit"
        readOnly
        defaultOpen
        defaultValue="2028-02-29T10:15"
        step={900}
        isTimeDisabled={(time) => time === '10:15'}
      />
    </form>,
  );
  await click(action('选择时间'));
  assert.equal(selected(), '10:15');
  assert.ok(action('确定').disabled && action('清空').disabled);
  await key('ArrowUp');
  await key('Enter');
  assert.equal(selected(), '10:15');
  assert.deepEqual(submitted(), ['2028-02-29T10:15']);
});

test('disabling an edited date abandons the draft and restores calendar focus', async () => {
  const view = (blocked: boolean) => (
    <DateTimePicker
      label="Visit"
      defaultOpen
      defaultValue="2028-02-29T10:00"
      isDateDisabled={(date) => blocked && date === '2028-03-01'}
    />
  );
  await render(view(false));
  await key('ArrowRight');
  await click(action('2028-03-01'));
  await key('ArrowDown');
  await render(view(true));
  assert.equal(document.activeElement, action('2028-02-29'));
  await click(action('选择时间'));
  assert.equal(selected(), '10:00');
});

test('a controlled parent can decline both the value and visibility requests', async () => {
  const events: (string | boolean)[] = [];
  const view = (value: string, open: boolean) => (
    <form>
      <DateTimePicker
        label="Visit"
        name="visit"
        value={value}
        open={open}
        step={900}
        onValueChange={(next) => events.push(next)}
        onOpenChange={(next) => events.push(next)}
      />
    </form>
  );
  const initial = '2028-02-01T09:15';
  await render(view(initial, false));
  await click(trigger());
  assert.equal(trigger().getAttribute('aria-expanded'), 'false');
  await render(view(initial, true));
  await click(action('2028-02-02'));
  await click(option('minute', '30'));
  await click(action('确定'));
  assert.deepEqual(events, [true, '2028-02-02T09:30', false]);
  assert.deepEqual(submitted(), [initial]);
  assert.ok(!panel().hidden);
  await render(view('2028-02-02T09:30', true));
  assert.deepEqual(submitted(), ['2028-02-02T09:30']);
  await render(view('', false));
  assert.deepEqual(submitted(), ['']);
  assert.ok(panel().hidden);
  assert.equal(events.length, 3);
});

test('external value changes replace a pending day and time and new rules prevent stale confirmations', async () => {
  const changes: string[] = [];
  const view = (value: string, locked: boolean) => (
    <DateTimePicker
      label="Visit"
      defaultOpen
      value={value}
      step={900}
      isTimeDisabled={() => locked}
      onValueChange={(next) => changes.push(next)}
    />
  );
  await render(view('2028-02-28T10:30', false));
  await click(action('2028-02-29'));
  await click(option('minute', '45'));
  const next = '2028-03-01T09:15';
  await render(view(next, false));
  await click(action('选择时间'));
  assert.equal(selected(), '09:15');
  await click(option('hour', '11'));
  await render(view(next, true));
  assert.ok(action('确定').disabled);
  await click(action('确定'));
  assert.ok(!panel().hidden);
  assert.deepEqual(changes, []);
});

test('an external form submits read-only values, excludes disabled inputs and honors cancelled resets', async () => {
  const changes: string[] = [];
  const initial = '2028-02-01T08:30';
  const view = (mode: 'edit' | 'read' | 'disabled') => (
    <>
      <form id="appointments" />
      <DateTimePicker
        label="Visit"
        form="appointments"
        name="visit"
        defaultValue={initial}
        defaultMonth="2028-02"
        readOnly={mode === 'read'}
        disabled={mode === 'disabled'}
        onValueChange={(next) => changes.push(next)}
      />
    </>
  );
  await render(view('read'));
  const form = trigger().form;
  assert.ok(form);
  await click(trigger());
  assert.ok(action('清空').disabled && action('确定').disabled);
  assert.equal(action('2028-02-02').getAttribute('aria-disabled'), 'true');
  await click(action('2028-02-02'));
  assert.deepEqual(submitted(), [initial]);
  await key('Escape');
  await render(view('edit'));
  await click(trigger());
  await click(action('清空'));
  assert.deepEqual(submitted(), ['']);
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  await act(async () => form.reset());
  assert.deepEqual(submitted(), ['']);
  await click(trigger());
  await click(action('2028-02-12'));
  await act(async () => form.reset());
  assert.ok(panel().hidden);
  assert.deepEqual(submitted(), [initial]);
  await render(view('disabled'));
  assert.ok(trigger().disabled);
  assert.deepEqual(submitted(), []);
  assert.deepEqual(changes, ['']);
});

function Parts({ cancel, container }: { cancel: boolean; container: Element | null }) {
  const picker = useDateTimePicker({ defaultValue: '2028-02-28T07:30', step: 900 });
  return (
    <>
      <DateTimePickerTrigger
        picker={picker}
        label="First"
        data-ui-motion="none"
        onClick={(event) => {
          if (cancel) event.preventDefault();
        }}
      >
        Pick
      </DateTimePickerTrigger>
      <Portal container={container}>
        <DateTimePickerContent picker={picker} label="First" data-ui-motion="custom" />
      </Portal>
      <DateTimePicker label="Other" defaultValue="2028-03-01T09:00" />
    </>
  );
}

test('composed parts respect event cancellation, motion overrides, Portal remounts and instance isolation', async () => {
  await render(<Parts cancel container={null} />);
  await click(trigger());
  assert.equal(trigger().getAttribute('aria-expanded'), 'false');
  assert.equal(trigger().dataset.uiMotion, 'none');
  await render(<Parts cancel={false} container={host} />);
  await click(trigger());
  const original = panel();
  assert.ok(host.contains(original));
  assert.equal(original.dataset.uiMotion, 'custom');
  await click(action('2028-02-29'));
  await click(option('minute', '45'));
  await render(<Parts cancel={false} container={document.body} />);
  assert.ok(!original.isConnected && !host.contains(panel()));
  assert.equal(selected(), '07:45');
  await click(action('确定'));
  assert.match(trigger().getAttribute('aria-label') ?? '', /First.*2028-02-29.*07:45/);
  assert.equal(trigger().textContent, 'Pick');
  assert.match(host.querySelector('[aria-label^=Other]')?.textContent ?? '', /2028-03-01.*09:00/);
});

function Actions({ changes, results }: { changes: string[]; results: boolean[] }) {
  const picker = useDateTimePicker({
    defaultValue: '2028-02-28T09:00',
    minTime: '09:00',
    maxTime: '11:00',
    step: 900,
    isDateDisabled: (day) => day === '2028-03-02',
    isTimeDisabled: (time, day) => time === '10:30' && day === '2028-03-01',
    onValueChange: (next) => changes.push(next),
  });
  return (
    <button
      type="button"
      onClick={() => {
        results.push(picker.selectDate('2028-02-29'));
        picker.select('hour', 10);
        picker.move('minute', 'ArrowDown');
        picker.select('minute', 16);
        picker.confirm();
        picker.confirm();
        results.push(picker.selectDate('2028-03-01'));
        picker.move('minute', 'ArrowDown');
        results.push(picker.selectDate('2028-03-02'));
        picker.confirm();
        picker.clear();
        picker.clear();
        picker.reset();
      }}
    >
      {picker.value}
    </button>
  );
}

test('consecutive hook actions read the latest day and clock changes and skip duplicate notifications', async () => {
  const changes: string[] = [];
  const results: boolean[] = [];
  await render(<Actions changes={changes} results={results} />);
  const button = host.querySelector('button');
  assert.ok(button);
  await click(button);
  assert.deepEqual(results, [true, true, false]);
  assert.deepEqual(changes, ['2028-02-29T10:15', '2028-03-01T10:45', '']);
  assert.equal(button.textContent, '2028-02-28T09:00');
});

test('invalid local values, impossible bounds, unsupported precision and switching ownership fail explicitly', async () => {
  for (const options of [
    { defaultValue: '2027-02-29T09:00' },
    { defaultValue: '2028-02-29' },
    { defaultValue: '2028-02-29T24:00' },
    { defaultValue: '2028-02-29T09:00:00Z' },
    { min: '2028-03-02T08:00', max: '2028-03-02T07:59' },
    { minTime: '25:00' },
    { step: 0 },
    { step: 0.5 },
    { step: 15, showSeconds: false },
  ]) {
    assert.throws(() => renderToString(<DateTimePicker label="Visit" {...options} />), RangeError);
  }
  await render(<DateTimePicker label="Visit" />);
  await assert.rejects(
    render(<DateTimePicker label="Visit" value="" onValueChange={() => {}} />),
    /cannot switch/,
  );
});

test('SSR in a different timezone and hydration reuse the local value, trigger and form input', async () => {
  const server = Bun.spawnSync(
    [process.execPath, `${import.meta.dir}/fixtures/ssr-date-time-picker.tsx`],
    { env: { ...process.env, TZ: 'Pacific/Kiritimati' } },
  );
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const original = trigger();
  const input = host.querySelector('input[name="visit"]');
  assert.ok(input);
  assert.match(original.textContent ?? '', /2028-02-29.*23:55:30/);
  assert.deepEqual(submitted(), ['2028-02-29T23:55:30']);
  assert.equal(host.querySelector('[role=dialog]'), null);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(
        host,
        <StrictMode>
          <ServerDateTimePicker />
        </StrictMode>,
        { onRecoverableError: (error) => errors.push(error) },
      );
    });
    assert.equal(trigger(), original);
    assert.ok(host.contains(input));
    const dialog = panel();
    assert.equal(dialog.dataset.uiMotion, 'panel-enter');
    assert.equal(document.activeElement, action('2028-02-29'));
    await click(action('2028-02-29'));
    assert.equal(selected(), '23:55:30');
    await click(option('second', '45'));
    await click(action('确定'));
    assert.deepEqual(submitted(), ['2028-02-29T23:55:45']);
    assert.equal(document.activeElement, original);
    await act(async () => root?.unmount());
    root = undefined;
    assert.ok(!dialog.isConnected);
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
  } finally {
    warnings.mockRestore();
  }
});
