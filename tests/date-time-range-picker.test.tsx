import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  type DateTimeRange,
  DateTimeRangePicker,
  Portal,
  type TimeUnit,
  type UseDateTimeRangePickerOptions,
  useDateTimeRangePicker,
} from '@kingne/ui-engine-react';
import { DateTimeRangePickerContent, DateTimeRangePickerTrigger } from '@kingne/ui-engine-react/ui';
import { act, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { ServerDateTimeRangePicker } from './fixtures/ssr-date-time-range-picker';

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

test('both endpoints stay provisional across leap day and midnight until one form commit', async () => {
  const events: (DateTimeRange | null | boolean)[] = [];
  await render(
    <form>
      <DateTimeRangePicker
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
  assert.equal(dialog.querySelector('[role=grid]')?.getAttribute('aria-multiselectable'), 'true');
  assert.equal(action('开始日期').getAttribute('aria-pressed'), 'true');
  assert.ok(action('开始时间').disabled && action('结束时间').disabled);
  assert.equal(document.activeElement, action('2028-02-28'));
  await key('ArrowRight');
  assert.equal(document.activeElement, action('2028-02-29'));
  await click(action('2028-02-29'));
  assert.equal(document.activeElement, column('hour'));
  await click(option('hour', '23'));
  await click(option('minute', '30'));
  assert.ok(action('确定').disabled);
  await key('Enter');
  assert.equal(panel(), dialog);
  assert.equal(document.activeElement, action('2028-02-29'));
  await key('ArrowRight');
  assert.equal(document.activeElement, action('2028-03-01'));
  await click(action('2028-03-01'));
  assert.equal(document.activeElement, column('hour'));
  await click(option('hour', '01'));
  await click(option('minute', '15'));
  assert.equal(dialog.querySelector('[role=status]')?.textContent, '共 1 小时 45 分钟');
  assert.deepEqual(submitted(), []);
  assert.deepEqual(events, [true]);
  await key('Enter', true);
  assert.ok(!dialog.hidden);
  await key('Enter');
  const pair: DateTimeRange = ['2028-02-29T23:30', '2028-03-01T01:15'];
  assert.deepEqual(events, [true, pair, false]);
  assert.deepEqual(submitted(), pair);
  assert.equal(document.activeElement, trigger());
  await click(trigger());
  await click(action('开始时间'));
  await click(option('hour', '20'));
  await click(action('结束时间'));
  await click(option('minute', '45'));
  await key('Escape');
  assert.equal(document.activeElement, trigger());
  assert.deepEqual(submitted(), pair);
  await click(trigger());
  await click(action('开始时间'));
  assert.equal(selected(), '23:30');
  await click(action('结束时间'));
  assert.equal(selected(), '01:15');
  assert.deepEqual(events.slice(3), [true, false, true]);
});

test('an earlier end on the same date is blocked, an equal endpoint is a valid zero-length range', async () => {
  const changes: (DateTimeRange | null)[] = [];
  await render(
    <DateTimeRangePicker
      label="Visit"
      defaultOpen
      defaultValue={['2028-02-29T09:30', '2028-02-29T10:00']}
      step={900}
      onValueChange={(next) => changes.push(next)}
    />,
  );
  await click(action('结束时间'));
  await click(option('hour', '09'));
  assert.equal(selected(), '09:00');
  assert.ok(panel().querySelector('[role=status][data-blocked]'));
  assert.ok(action('确定').disabled);
  await key('Enter');
  assert.ok(!panel().hidden);
  assert.deepEqual(changes, []);
  await click(option('minute', '30'));
  assert.equal(panel().querySelector('[role=status][data-blocked]'), null);
  assert.equal(panel().querySelector('[role=status]')?.textContent, '共 0 秒');
  await click(action('确定'));
  assert.deepEqual(changes, [['2028-02-29T09:30', '2028-02-29T09:30']]);
});

test('the first and last dates intersect daily bounds while preserving the daily step grid', async () => {
  const changes: (DateTimeRange | null)[] = [];
  await render(
    <DateTimeRangePicker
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
  await click(action('结束日期'));
  await click(action('2028-02-13'));
  assert.ok(option('hour', '08').disabled && option('hour', '12').disabled);
  assert.deepEqual(
    Array.from(column('minute').querySelectorAll('[role=option]'), (row) => row.textContent),
    ['00', '15', '30', '45'],
  );
  await click(option('hour', '11'));
  assert.equal(selected(), '11:00');
  await click(action('结束日期'));
  await click(action('2028-02-14'));
  assert.equal(selected(), '09:00');
  assert.ok(option('hour', '11').disabled);
  await click(option('hour', '10'));
  assert.ok(option('minute', '30').disabled);
  await click(option('minute', '15'));
  await click(action('开始日期'));
  assert.ok(action('2028-02-12').hasAttribute('data-range-start'));
  assert.ok(action('2028-02-13').hasAttribute('data-in-range'));
  assert.ok(action('2028-02-14').hasAttribute('data-range-end'));
  await click(action('确定'));
  assert.deepEqual(changes, [['2028-02-12T09:30', '2028-02-14T10:15']]);
});

test('a disabled interior day blocks an otherwise valid pair without losing the chosen start', async () => {
  const changes: (DateTimeRange | null)[] = [];
  await render(
    <DateTimeRangePicker
      label="Visit"
      defaultOpen
      defaultValue={['2028-02-01T09:00', '2028-02-01T11:00']}
      min="2028-02-01"
      max="2028-02-29"
      isDateDisabled={(day) => day === '2028-02-03'}
      onValueChange={(next) => changes.push(next)}
    />,
  );
  await click(action('结束日期'));
  assert.equal(action('2028-02-03').getAttribute('aria-disabled'), 'true');
  await click(action('2028-02-03'));
  await click(action('2028-02-04'));
  assert.ok(panel().querySelector('[role=status][data-blocked]'));
  assert.ok(action('确定').disabled);
  await click(action('结束日期'));
  await click(action('2028-02-02'));
  assert.equal(selected(), '11:00');
  await click(action('确定'));
  assert.deepEqual(changes, [['2028-02-01T09:00', '2028-02-02T11:00']]);
});

test('disabled midnight blocks a span even if both endpoints are available', async () => {
  const changes: (DateTimeRange | null)[] = [];
  await render(
    <DateTimeRangePicker
      label="Shift"
      defaultOpen
      defaultValue={['2028-02-10T23:00', '2028-02-10T23:15']}
      minTime="22:00"
      maxTime="02:00"
      step={900}
      isTimeDisabled={(time, day) => day === '2028-02-11' && time === '00:00'}
      onValueChange={(next) => changes.push(next)}
    />,
  );
  await click(action('结束日期'));
  await click(action('2028-02-11'));
  await click(option('hour', '00'));
  assert.equal(selected(), '00:15');
  assert.ok(option('minute', '00').disabled);
  assert.ok(panel().querySelector('[role=status][data-blocked]'));
  await key('Enter');
  assert.ok(!panel().hidden);
  assert.deepEqual(changes, []);
  await click(action('结束日期'));
  await click(action('2028-02-10'));
  await click(option('hour', '23'));
  await click(option('minute', '45'));
  await click(action('确定'));
  assert.deepEqual(changes, [['2028-02-10T23:00', '2028-02-10T23:45']]);
});

test('second-level keyboard navigation skips disabled slots and focuses the end date on Enter', async () => {
  const changes: (DateTimeRange | null)[] = [];
  await render(
    <DateTimeRangePicker
      label="Cue"
      defaultOpen
      defaultValue={['2028-02-01T09:00:00', '2028-02-01T09:00:00']}
      step={15}
      isTimeDisabled={(time) => time === '09:00:15'}
      onValueChange={(next) => changes.push(next)}
    />,
  );
  await click(action('开始时间'));
  await key('ArrowRight');
  await key('ArrowRight');
  assert.equal(document.activeElement, column('second'));
  await key('ArrowDown');
  assert.equal(selected(), '09:00:30');
  assert.equal(column('second').getAttribute('aria-activedescendant'), option('second', '30').id);
  await key('Enter');
  assert.equal(document.activeElement, action('2028-02-01'));
  await click(action('2028-02-01'));
  await click(option('hour', '09'));
  await key('ArrowRight');
  await key('Home');
  await key('ArrowRight');
  await key('End');
  await key('ArrowLeft');
  assert.equal(document.activeElement, column('minute'));
  assert.deepEqual(changes, []);
  await key('Enter');
  assert.deepEqual(changes, [['2028-02-01T09:00:30', '2028-02-01T09:00:45']]);
  assert.equal(document.activeElement, trigger());
});

test('controlled value and visibility changes may be rejected independently, new props replace pending edits', async () => {
  const events: (DateTimeRange | null | boolean)[] = [];
  const view = (value: DateTimeRange | null, open: boolean) => (
    <form>
      <DateTimeRangePicker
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
  const initial: DateTimeRange = ['2028-02-01T09:15', '2028-02-02T10:00'];
  await render(view(initial, false));
  await click(trigger());
  assert.equal(trigger().getAttribute('aria-expanded'), 'false');
  await render(view(initial, true));
  await click(action('开始时间'));
  await click(option('minute', '30'));
  await click(action('确定'));
  assert.deepEqual(events, [true, ['2028-02-01T09:30', '2028-02-02T10:00'], false]);
  assert.deepEqual(submitted(), initial);
  assert.ok(!panel().hidden);
  await click(action('开始时间'));
  await click(option('minute', '45'));
  await render(view([...initial], true));
  assert.equal(selected(), '09:45');
  const replacement: DateTimeRange = ['2028-03-01T10:15', '2028-03-02T17:00'];
  await render(view(replacement, true));
  await click(action('开始时间'));
  assert.equal(selected(), '10:15');
  assert.deepEqual(submitted(), replacement);
  await render(view(null, false));
  assert.ok(panel().hidden);
  assert.deepEqual(submitted(), []);
  assert.equal(events.length, 3);
});

test('an unavailable end rejects a stale edit and can be corrected to the first available time', async () => {
  const changes: (DateTimeRange | null)[] = [];
  const view = (slots: 'all' | 'none' | 'first') => (
    <DateTimeRangePicker
      label="Visit"
      defaultOpen
      defaultValue={['2028-02-01T09:15', '2028-02-02T10:00']}
      minTime="09:00"
      maxTime="11:00"
      step={900}
      isTimeDisabled={(time, day) =>
        day === '2028-02-02' && (slots === 'none' || (slots === 'first' && time !== '09:00'))
      }
      onValueChange={(next) => changes.push(next)}
    />
  );
  await render(view('all'));
  await click(action('结束时间'));
  await click(option('minute', '45'));
  assert.equal(selected(), '10:45');
  await render(view('none'));
  assert.ok(action('确定').disabled);
  await click(action('确定'));
  assert.ok(!panel().hidden);
  assert.deepEqual(changes, []);
  await render(view('first'));
  await click(option('hour', '09'));
  assert.equal(selected(), '09:00');
  await click(action('确定'));
  assert.deepEqual(changes, [['2028-02-01T09:15', '2028-02-02T09:00']]);
  await render(view('none'));
  await click(trigger());
  await click(action('结束日期'));
  await click(action('2028-02-02'));
  assert.ok(action('确定').disabled);
  await render(view('all'));
  await click(option('hour', '10'));
  assert.equal(selected(), '10:00');
  await click(action('确定'));
  assert.deepEqual(changes[1], ['2028-02-01T09:15', '2028-02-02T10:00']);
});

test('external forms submit read-only pairs, respect cancelled resets and omit disabled fields', async () => {
  const changes: (DateTimeRange | null)[] = [];
  const initial: DateTimeRange = ['2028-02-01T09:00', '2028-02-01T11:00'];
  const view = (mode: 'read' | 'edit' | 'disabled') => (
    <>
      <form id="appointments" />
      <DateTimeRangePicker
        label="Visit"
        name="visit"
        form="appointments"
        defaultMonth="2028-02"
        defaultValue={initial}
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
  await click(action('结束时间'));
  await key('ArrowDown');
  assert.equal(selected(), '11:00');
  assert.deepEqual(submitted(), initial);
  await key('Escape');
  await render(view('edit'));
  await click(trigger());
  await click(action('清空'));
  assert.deepEqual(submitted(), []);
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  await act(async () => form.reset());
  assert.deepEqual(submitted(), []);
  await click(trigger());
  await click(action('2028-02-10'));
  await act(async () => form.reset());
  assert.ok(panel().hidden);
  assert.deepEqual(submitted(), initial);
  await render(view('disabled'));
  assert.ok(trigger().disabled);
  assert.deepEqual(submitted(), []);
  assert.deepEqual(changes, [null]);
});

function Parts({ cancel, container }: { cancel: boolean; container: Element | null }) {
  const picker = useDateTimeRangePicker({
    defaultValue: ['2028-02-28T07:30', '2028-02-29T11:00'],
    step: 900,
  });
  return (
    <>
      <DateTimeRangePickerTrigger
        picker={picker}
        label="First"
        data-ui-motion="none"
        onClick={(event) => {
          if (cancel) event.preventDefault();
        }}
      >
        Pick
      </DateTimeRangePickerTrigger>
      <Portal container={container}>
        <DateTimeRangePickerContent picker={picker} label="First" data-ui-motion="custom" />
      </Portal>
      <DateTimeRangePicker label="Other" defaultValue={['2028-03-01T09:00', '2028-03-02T18:00']} />
    </>
  );
}

test('composed parts respect cancellation and keep the correct draft across Portal targets', async () => {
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
  assert.match(trigger().getAttribute('aria-label') ?? '', /First.*2028-02-29.*07:45.*11:00/);
  assert.equal(trigger().textContent, 'Pick');
  assert.match(host.querySelector('[aria-label^=Other]')?.textContent ?? '', /09:00.*18:00/);
});

const workingHours: UseDateTimeRangePickerOptions = {
  minTime: '09:00',
  maxTime: '11:00',
  step: 900,
  isDateDisabled: (day) => day === '2028-03-03',
  isTimeDisabled: (time, day) =>
    (day === '2028-02-29' && time === '10:15') || time === '12:30' || time === '10:47',
};

function Actions({
  options,
  run,
}: {
  options: UseDateTimeRangePickerOptions;
  run: (picker: ReturnType<typeof useDateTimeRangePicker>) => void;
}) {
  const picker = useDateTimeRangePicker(options);
  return (
    <button type="button" onClick={() => run(picker)}>
      {picker.value?.join('/')}
    </button>
  );
}

test('consecutive hook actions edit the latest endpoint and never notify with a partial or duplicate pair', async () => {
  const changes: (DateTimeRange | null)[] = [];
  const results: boolean[] = [];
  await render(
    <Actions
      options={{ ...workingHours, onValueChange: (next) => changes.push(next) }}
      run={(picker) => {
        results.push(picker.selectDate('2028-02-29'));
        picker.select('hour', 10);
        picker.move('minute', 'ArrowDown');
        picker.confirm();
        picker.setActive('end');
        results.push(picker.selectDate('2028-03-01'));
        picker.select('hour', 11);
        picker.select('minute', 16);
        results.push(picker.selectDate('2028-03-03'));
        picker.confirm();
        picker.confirm();
        picker.clear();
        picker.clear();
        picker.selectRange(['2028-03-01T09:30', '2028-03-01T10:30']);
      }}
    />,
  );
  const button = host.querySelector('button');
  assert.ok(button);
  await click(button);
  assert.deepEqual(results, [true, true, false]);
  assert.deepEqual(changes, [
    ['2028-02-29T10:30', '2028-03-01T11:00'],
    null,
    ['2028-03-01T09:30', '2028-03-01T10:30'],
  ]);
  assert.equal(button.textContent, '2028-03-01T09:30/2028-03-01T10:30');
});

test('direct range selection checks the order, step and disabled times on the first, interior and last days', async () => {
  const rejected: DateTimeRange[] = [
    ['2028-03-01T10:30', '2028-02-28T11:00'],
    ['2028-03-01T09:00', '2028-03-01T09:10'],
    ['2028-02-29T09:00', '2028-03-01T10:00'],
    ['2028-02-28T11:00', '2028-03-01T09:00'],
    ['2028-02-28T10:00', '2028-02-29T10:30'],
    ['2028-03-02T11:00', '2028-03-04T09:00'],
  ];
  const allowed: DateTimeRange = ['2028-02-29T10:30', '2028-03-01T10:30'];
  const results: boolean[] = [];
  const changes: (DateTimeRange | null)[] = [];
  await render(
    <Actions
      options={{ ...workingHours, onValueChange: (next) => changes.push(next) }}
      run={(picker) => {
        for (const pair of rejected) {
          results.push(picker.canSelectRange(pair), picker.selectRange(pair));
        }
        results.push(picker.canSelectRange(allowed), picker.selectRange(allowed));
      }}
    />,
  );
  const button = host.querySelector('button');
  assert.ok(button);
  await click(button);
  assert.deepEqual(results, [...Array(rejected.length * 2).fill(false), true, true]);
  assert.deepEqual(changes, [allowed]);
});

test('direct validation uses the candidate precision and compares equal wall times numerically', async () => {
  const results: boolean[] = [];
  await render(
    <Actions
      options={{ isTimeDisabled: (time) => time === '09:00:15' }}
      run={(picker) => {
        results.push(
          picker.canSelectRange(['2028-02-29T09:00', '2028-02-29T09:01']),
          picker.canSelectRange(['2028-02-29T09:00:00', '2028-02-29T09:01:00']),
          picker.canSelectRange(['2028-02-29T09:00:00', '2028-02-29T09:00']),
        );
      }}
    />,
  );
  const button = host.querySelector('button');
  assert.ok(button);
  await click(button);
  assert.deepEqual(results, [true, false, true]);
});

test('calendar cursor movement does not scan an unchanged interval, confirmation rechecks it', async () => {
  let calls = 0;
  const changes: (DateTimeRange | null)[] = [];
  const range: DateTimeRange = ['2028-02-28T23:59:30', '2028-03-01T00:00:30'];
  await render(
    <DateTimeRangePicker
      label="Shift"
      defaultValue={range}
      step={15}
      isTimeDisabled={() => {
        calls++;
        return false;
      }}
      onValueChange={(next) => changes.push(next)}
    />,
  );
  assert.equal(calls, 0);
  await click(trigger());
  const visits = calls;
  assert.ok(visits > 5760);
  await key('ArrowRight');
  await key('ArrowRight');
  assert.equal(calls, visits);
  await click(action('确定'));
  assert.ok(calls > visits);
  assert.deepEqual(changes, []);
});

test('invalid local datetimes, reversed initial ranges, invalid steps and switching ownership fail explicitly', async () => {
  for (const range of [
    ['2027-02-29T09:00', '2028-03-01T09:00'],
    ['2028-02-29T09:00', '2028-03-01T24:00'],
    ['2028-02-29T09:00', '2028-03-01T08:00:00Z'],
    ['2028-02-29T09:00:01', '2028-02-29T09:00'],
  ] as const) {
    assert.throws(
      () => renderToString(<DateTimeRangePicker label="Visit" defaultValue={range} />),
      RangeError,
    );
  }
  for (const options of [
    { min: '2028-03-02T08:00', max: '2028-03-02T07:59' },
    { step: 0 },
    { step: 0.5 },
    { step: 15, showSeconds: false },
  ]) {
    assert.throws(
      () => renderToString(<DateTimeRangePicker label="Visit" {...options} />),
      RangeError,
    );
  }
  await render(<DateTimeRangePicker label="Visit" />);
  await assert.rejects(
    render(<DateTimeRangePicker label="Visit" value={null} onValueChange={() => {}} />),
    /cannot switch/,
  );
});

test('SSR in a different timezone and hydration reuse the trigger and both fields before mounting the dialog', async () => {
  const server = Bun.spawnSync(
    [process.execPath, `${import.meta.dir}/fixtures/ssr-date-time-range-picker.tsx`],
    { env: { ...process.env, TZ: 'Pacific/Kiritimati' } },
  );
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const original = trigger();
  const inputs = host.querySelectorAll('input[name="visit"]');
  assert.equal(inputs.length, 2);
  assert.match(original.textContent ?? '', /2028-02-29.*23:55:30.*2028-03-01.*01:15:45/);
  assert.deepEqual(submitted(), ['2028-02-29T23:55:30', '2028-03-01T01:15:45']);
  assert.equal(host.querySelector('[role=dialog]'), null);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(
        host,
        <StrictMode>
          <ServerDateTimeRangePicker />
        </StrictMode>,
        { onRecoverableError: (error) => errors.push(error) },
      );
    });
    assert.equal(trigger(), original);
    for (const input of inputs) assert.ok(host.contains(input));
    const dialog = panel();
    assert.equal(dialog.dataset.uiMotion, 'panel-enter');
    assert.equal(document.activeElement, action('2028-02-29'));
    await click(action('2028-02-29'));
    assert.equal(selected(), '23:55:30');
    await click(option('second', '45'));
    await click(action('确定'));
    assert.deepEqual(submitted(), ['2028-02-29T23:55:45', '2028-03-01T01:15:45']);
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
