import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  Portal,
  type TimeRange,
  TimeRangePicker,
  type TimeUnit,
  type UseTimeRangePickerOptions,
  type UseTimeRangePickerReturn,
  useTimeRangePicker,
} from '@kingne/ui-engine-react';
import { TimeRangePickerContent, TimeRangePickerTrigger } from '@kingne/ui-engine-react/ui';
import { act, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { ServerTimeRangePicker } from './fixtures/ssr-time-range-picker';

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
  return new window.FormData(form).getAll('shift');
}

test('both endpoints stay provisional until a single overnight commit, Escape discards both edits', async () => {
  const events: (TimeRange | null | boolean)[] = [];
  await render(
    <form>
      <TimeRangePicker
        label="Shift"
        name="shift"
        step={900}
        onValueChange={(next) => events.push(next)}
        onOpenChange={(open) => events.push(open)}
      />
    </form>,
  );
  await click(trigger());
  assert.ok(!host.contains(panel()) && !panel().hidden);
  assert.equal(action('开始时间').getAttribute('aria-pressed'), 'true');
  assert.equal(document.activeElement, column('hour'));
  await click(option('hour', '23'));
  await click(option('minute', '15'));
  await click(action('结束时间'));
  assert.equal(action('开始时间').getAttribute('aria-pressed'), 'false');
  assert.equal(action('结束时间').getAttribute('aria-pressed'), 'true');
  await click(option('hour', '01'));
  await click(option('minute', '30'));
  assert.equal(panel().querySelector('[role=status]')?.textContent, '共 2 小时 15 分钟');
  assert.equal(action('结束时间').getAttribute('aria-description'), '次日 01:30');
  assert.deepEqual(submitted(), []);
  assert.deepEqual(events, [true]);
  await click(action('确定'));
  assert.deepEqual(events, [true, ['23:15', '01:30'], false]);
  assert.deepEqual(submitted(), ['23:15', '01:30']);
  assert.match(trigger().textContent ?? '', /23:15.*次日.*01:30/);
  assert.equal(document.activeElement, trigger());
  await click(trigger());
  await click(option('hour', '22'));
  await click(action('结束时间'));
  await click(option('minute', '45'));
  await key('Escape');
  assert.equal(document.activeElement, trigger());
  await click(trigger());
  assert.equal(selected(), '23:15');
  await click(action('结束时间'));
  assert.equal(selected(), '01:30');
  assert.deepEqual(events.slice(3), [true, false, true]);
});

test('overnight bounds keep 23 and 00 adjacent and allow the full shift up to the inclusive maximum', async () => {
  const changes: (TimeRange | null)[] = [];
  await render(
    <TimeRangePicker
      label="Night shift"
      defaultOpen
      min="22:15"
      max="01:15"
      step={900}
      onValueChange={(next) => changes.push(next)}
    />,
  );
  assert.equal(selected(), '22:15');
  assert.equal(panel().querySelector('[role=status]')?.textContent, '共 0 秒');
  assert.ok(option('hour', '02').disabled && option('minute', '00').disabled);
  assert.deepEqual(
    Array.from(column('minute').querySelectorAll('[role=option]'), (row) => row.textContent),
    ['00', '15', '30', '45'],
  );
  await key('Enter');
  assert.equal(document.activeElement, column('hour'));
  await key('ArrowDown');
  assert.equal(selected(), '23:15');
  await key('ArrowDown');
  assert.equal(selected(), '00:15');
  await key('End');
  assert.equal(selected(), '01:15');
  assert.ok(option('minute', '30').disabled);
  assert.deepEqual(changes, []);
  await key('Enter');
  assert.deepEqual(changes, [['22:15', '01:15']]);
  assert.equal(document.activeElement, trigger());
});

test('disabled midnight blocks a span even when both endpoints are enabled, then the end can be corrected', async () => {
  const changes: (TimeRange | null)[] = [];
  await render(
    <TimeRangePicker
      label="Shift"
      defaultOpen
      defaultValue={['23:00', '23:15']}
      step={900}
      isTimeDisabled={(time) => time === '00:00'}
      onValueChange={(next) => changes.push(next)}
    />,
  );
  await click(action('结束时间'));
  await click(option('hour', '00'));
  assert.equal(selected(), '00:15');
  assert.equal(option('minute', '00').getAttribute('aria-disabled'), 'true');
  await click(option('minute', '00'));
  assert.equal(selected(), '00:15');
  assert.ok(action('确定').disabled);
  assert.ok(panel().querySelector('[role=status][data-blocked]'));
  await key('Enter');
  assert.ok(!panel().hidden);
  assert.deepEqual(changes, []);
  await click(option('hour', '23'));
  await click(option('minute', '45'));
  assert.equal(panel().querySelector('[role=status][data-blocked]'), null);
  await click(action('确定'));
  assert.deepEqual(changes, [['23:00', '23:45']]);
});

test('keyboard navigation skips disabled seconds, moves focus to the end and submits once', async () => {
  const changes: (TimeRange | null)[] = [];
  await render(
    <TimeRangePicker
      label="Cue"
      defaultOpen
      min="09:00"
      max="09:01"
      step={15}
      isTimeDisabled={(time) => time === '09:00:15'}
      onValueChange={(next) => changes.push(next)}
    />,
  );
  await key('ArrowRight');
  await key('ArrowRight');
  assert.equal(document.activeElement, column('second'));
  await key('ArrowDown');
  assert.equal(selected(), '09:00:30');
  assert.equal(column('second').getAttribute('aria-activedescendant'), option('second', '30').id);
  await key('Enter');
  assert.equal(action('结束时间').getAttribute('aria-pressed'), 'true');
  assert.equal(document.activeElement, column('hour'));
  await key('ArrowRight');
  await key('Home');
  await key('ArrowRight');
  await key('End');
  await key('ArrowLeft');
  assert.equal(document.activeElement, column('minute'));
  await key('Enter', true);
  assert.ok(!panel().hidden);
  assert.deepEqual(changes, []);
  await key('Enter');
  assert.deepEqual(changes, [['09:00:30', '09:00:45']]);
  assert.equal(document.activeElement, trigger());
});

test('controlled values and visibility requests are independent, incoming props replace an older draft', async () => {
  const events: (TimeRange | null | boolean)[] = [];
  const view = (value: TimeRange | null, open: boolean) => (
    <form>
      <TimeRangePicker
        label="Shift"
        name="shift"
        value={value}
        open={open}
        step={900}
        onValueChange={(next) => events.push(next)}
        onOpenChange={(next) => events.push(next)}
      />
    </form>
  );
  const previous: TimeRange = ['09:00', '10:00'];
  await render(view(previous, false));
  await click(trigger());
  assert.equal(trigger().getAttribute('aria-expanded'), 'false');
  await render(view(previous, true));
  await click(option('minute', '30'));
  await click(action('确定'));
  assert.deepEqual(events, [true, ['09:30', '10:00'], false]);
  assert.ok(!panel().hidden);
  assert.deepEqual(submitted(), previous);
  await click(action('开始时间'));
  await click(option('minute', '15'));
  await render(view(['09:00', '10:00'], true));
  assert.equal(selected(), '09:15');
  await render(view(['11:30', '12:00'], true));
  assert.equal(selected(), '11:30');
  assert.deepEqual(submitted(), ['11:30', '12:00']);
  await render(view(null, false));
  assert.ok(panel().hidden);
  assert.deepEqual(submitted(), []);
  assert.equal(events.length, 3);
});

test('read-only pairs submit, clear and reset work with an external form, disabled fields are omitted', async () => {
  const changes: (TimeRange | null)[] = [];
  const initial: TimeRange = ['07:00', '08:00'];
  const view = (mode: 'edit' | 'read' | 'disabled') => (
    <>
      <form id="hours" />
      <TimeRangePicker
        form="hours"
        label="Shift"
        name="shift"
        readOnly={mode === 'read'}
        disabled={mode === 'disabled'}
        defaultValue={initial}
        onValueChange={(next) => changes.push(next)}
      />
    </>
  );
  await render(view('read'));
  const form = trigger().form;
  assert.ok(form);
  await click(trigger());
  assert.ok(action('清空').disabled && action('确定').disabled);
  await key('ArrowDown');
  assert.equal(selected(), '07:00');
  await click(action('结束时间'));
  await click(option('hour', '12'));
  assert.equal(selected(), '08:00');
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
  await click(option('hour', '09'));
  await act(async () => form.reset());
  assert.ok(panel().hidden);
  assert.deepEqual(submitted(), initial);
  await render(view('disabled'));
  assert.ok(trigger().disabled);
  assert.deepEqual(submitted(), []);
  assert.deepEqual(changes, [null]);
});

test('a change in availability rechecks the draft and a fully blocked picker never submits', async () => {
  let checked = 0;
  const changes: (TimeRange | null)[] = [];
  const view = (locked: boolean) => (
    <TimeRangePicker
      label="Shift"
      defaultValue={['12:00', '13:00']}
      min="12:00"
      max="14:00"
      step={1800}
      isTimeDisabled={() => {
        checked++;
        return locked;
      }}
      onValueChange={(next) => changes.push(next)}
    />
  );
  renderToString(view(true));
  await render(view(false));
  assert.equal(checked, 0);
  await click(trigger());
  await click(option('minute', '30'));
  assert.equal(selected(), '12:30');
  await render(view(true));
  assert.equal(selected(), '');
  assert.equal(panel().querySelector('[role=option]:enabled'), null);
  assert.ok(action('确定').disabled);
  await key('Enter');
  await key('Enter');
  assert.ok(!panel().hidden);
  await render(view(false));
  await click(action('开始时间'));
  assert.equal(selected(), '12:00');
  assert.deepEqual(changes, []);
});

function Parts({ cancel, container }: { cancel: boolean; container: Element | null }) {
  const picker = useTimeRangePicker({ defaultValue: ['07:30', '09:00'], step: 900 });
  return (
    <>
      <TimeRangePickerTrigger
        picker={picker}
        label="First"
        data-ui-motion="none"
        onClick={(event) => {
          if (cancel) event.preventDefault();
        }}
      >
        Pick
      </TimeRangePickerTrigger>
      <Portal container={container}>
        <TimeRangePickerContent picker={picker} label="First" data-ui-motion="custom" />
      </Portal>
      <TimeRangePicker label="Other" defaultValue={['10:00', '11:00']} />
    </>
  );
}

test('independent parts honor cancellation and retain the draft across Portal targets', async () => {
  await render(<Parts cancel container={null} />);
  await click(trigger());
  assert.equal(trigger().getAttribute('aria-expanded'), 'false');
  assert.equal(trigger().dataset.uiMotion, 'none');
  await render(<Parts cancel={false} container={host} />);
  await click(trigger());
  const original = panel();
  assert.ok(host.contains(original));
  assert.equal(original.dataset.uiMotion, 'custom');
  await click(option('minute', '45'));
  await render(<Parts cancel={false} container={document.body} />);
  assert.ok(!original.isConnected && !host.contains(panel()));
  assert.equal(selected(), '07:45');
  await click(action('确定'));
  assert.match(trigger().getAttribute('aria-label') ?? '', /First.*07:45.*09:00/);
  assert.equal(trigger().textContent, 'Pick');
  assert.match(host.querySelector('[aria-label^=Other]')?.textContent ?? '', /10:00.*11:00/);
});

function Actions({
  options,
  run,
}: {
  options: UseTimeRangePickerOptions;
  run: (picker: UseTimeRangePickerReturn) => void;
}) {
  const picker = useTimeRangePicker(options);
  return (
    <button type="button" onClick={() => run(picker)}>
      {picker.value?.join('/')}
    </button>
  );
}

test('consecutive hook calls read both current endpoints and avoid duplicate notifications', async () => {
  const changes: (TimeRange | null)[] = [];
  await render(
    <Actions
      options={{
        defaultValue: ['09:00', '10:00'],
        step: 900,
        onValueChange: (next) => changes.push(next),
      }}
      run={(picker) => {
        picker.select('minute', 15);
        picker.select('minute', 17);
        picker.setActive('end');
        picker.select('hour', 11);
        picker.move('minute', 'ArrowDown');
        picker.confirm();
        picker.selectRange(['09:15', '11:15']);
        picker.clear();
        picker.clear();
        picker.selectRange(['12:30', '12:30']);
      }}
    />,
  );
  const button = host.querySelector('button');
  assert.ok(button);
  await click(button);
  assert.equal(button.textContent, '12:30/12:30');
  assert.deepEqual(changes, [['09:15', '11:15'], null, ['12:30', '12:30']]);
});

test('selectRange validates the requested precision even when the current value has no seconds', async () => {
  const changes: (TimeRange | null)[] = [];
  const checks: boolean[] = [];
  const blocked: TimeRange = ['12:00:00', '12:05:00'];
  const precise: TimeRange = ['12:02:30', '12:05:00'];
  await render(
    <Actions
      options={{
        defaultValue: ['09:00', '09:30'],
        isTimeDisabled: (time) => time === '12:02:15',
        onValueChange: (next) => changes.push(next),
      }}
      run={(picker) => {
        checks.push(
          picker.canSelectRange(['12:00', '12:05']),
          picker.canSelectRange(blocked),
          picker.selectRange(blocked),
          picker.selectRange(precise),
        );
      }}
    />,
  );
  const button = host.querySelector('button');
  assert.ok(button);
  await click(button);
  assert.deepEqual(checks, [true, false, false, true]);
  assert.deepEqual(changes, [precise]);
  await render(
    <Actions
      key="minutes"
      options={{
        showSeconds: false,
        onValueChange: () => assert.fail('unexpected second precision'),
      }}
      run={(picker) => checks.push(picker.selectRange(precise))}
    />,
  );
  const minutes = host.querySelector('button');
  assert.ok(minutes);
  await click(minutes);
  assert.equal(checks.at(-1), false);
});

test('range validation checks both sides of midnight and uses the same step base as TimePicker', async () => {
  const changes: (TimeRange | null)[] = [];
  const checks: boolean[] = [];
  await render(
    <Actions
      options={{
        min: '23:54',
        max: '00:20',
        step: 420,
        isTimeDisabled: (time) => time === '00:06',
        onValueChange: (next) => changes.push(next),
      }}
      run={(picker) => {
        checks.push(
          picker.canSelectRange(['23:54', '00:01']),
          picker.canSelectRange(['23:54', '00:06']),
          picker.selectRange(['23:54', '00:13']),
          picker.selectRange(['00:13', '23:54']),
          picker.selectRange(['00:13', '00:20']),
        );
      }}
    />,
  );
  const button = host.querySelector('button');
  assert.ok(button);
  await click(button);
  assert.deepEqual(checks, [false, false, false, false, true]);
  assert.deepEqual(changes, [['00:13', '00:20']]);
});

test('a valid pair of endpoints cannot cross the gap outside daytime bounds', async () => {
  await render(<TimeRangePicker label="Shift" min="08:00" max="18:00" defaultOpen step={3600} />);
  await click(option('hour', '17'));
  await click(action('结束时间'));
  await click(option('hour', '09'));
  assert.ok(action('确定').disabled);
  await click(option('hour', '18'));
  assert.ok(!action('确定').disabled);
});

test('invalid times, unsupported precision and switching ownership fail explicitly', async () => {
  for (const range of [
    ['24:00', '00:30'],
    ['12:00', ''],
    ['09:00', '10:30:00.5'],
  ] as const) {
    assert.throws(
      () => renderToString(<TimeRangePicker label="Shift" defaultValue={range} />),
      RangeError,
    );
  }
  for (const options of [{ step: 0.5 }, { step: 0 }, { step: 5, showSeconds: false }]) {
    assert.throws(() => renderToString(<TimeRangePicker label="Shift" {...options} />), RangeError);
  }
  await render(<TimeRangePicker label="Shift" />);
  await assert.rejects(
    render(<TimeRangePicker label="Shift" value={null} onValueChange={() => {}} />),
    /cannot switch/,
  );
});

test('SSR and hydration reuse the trigger and both fields, then mount and clean up the portaled dialog', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-time-range-picker.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const original = trigger();
  const inputs = host.querySelectorAll('input[name="shift"]');
  assert.equal(inputs.length, 2);
  assert.deepEqual(submitted(), ['23:55:30', '00:15:45']);
  assert.match(original.textContent ?? '', /次日/);
  assert.equal(host.querySelector('[role=dialog]'), null);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(
        host,
        <StrictMode>
          <ServerTimeRangePicker />
        </StrictMode>,
        { onRecoverableError: (error) => errors.push(error) },
      );
    });
    assert.equal(trigger(), original);
    for (const input of inputs) assert.ok(host.contains(input));
    const dialog = panel();
    assert.equal(dialog.dataset.uiMotion, 'panel-enter');
    assert.equal(document.activeElement, column('hour'));
    assert.equal(selected(), '23:55:30');
    await click(option('second', '45'));
    await click(action('确定'));
    assert.deepEqual(submitted(), ['23:55:45', '00:15:45']);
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
