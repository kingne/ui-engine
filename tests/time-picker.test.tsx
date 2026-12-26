import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { Portal, TimePicker, TimePickerColumn, useTimePicker } from '@kingne/ui-engine-react';
import { TimePickerContent, TimePickerTrigger } from '@kingne/ui-engine-react/ui';
import { act, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { ServerTimePicker } from './fixtures/ssr-time-picker';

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

type Unit = 'hour' | 'minute' | 'second';

function column(unit: Unit) {
  const list = panel().querySelector<HTMLElement>(`[role="listbox"][data-unit="${unit}"]`);
  assert.ok(list, unit);
  return list;
}

function option(unit: Unit, value: string) {
  const options = column(unit).querySelectorAll<HTMLElement>('[role="option"]');
  const node = Array.from(options).find((item) => item.textContent === value);
  assert.ok(node, `${unit} ${value}`);
  return node;
}

function draft() {
  return Array.from(
    panel().querySelectorAll('[role="option"][aria-selected="true"]'),
    (node) => node.textContent,
  ).join(':');
}

function action(text: string) {
  const button = Array.from(panel().querySelectorAll('button')).find((b) => b.textContent === text);
  assert.ok(button, text);
  return button;
}

async function click(node: HTMLElement) {
  await act(async () => node.click());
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
  return new window.FormData(form).getAll('departure');
}

test('clicks edit a draft until confirmation and Escape restores the last committed time', async () => {
  const events: (string | boolean)[] = [];
  await render(
    <form>
      <TimePicker
        label="Departure"
        name="departure"
        onValueChange={(time) => events.push(time)}
        onOpenChange={(open) => events.push(open)}
      />
    </form>,
  );
  await click(trigger());
  assert.ok(!host.contains(panel()) && !panel().hidden);
  assert.equal(panel().querySelectorAll('[role=listbox]').length, 2);
  assert.equal(document.activeElement, column('hour'));
  await click(option('hour', '09'));
  await click(option('minute', '35'));
  assert.equal(draft(), '09:35');
  assert.equal(trigger().textContent, '请选择时间');
  assert.deepEqual(submitted(), ['']);
  assert.deepEqual(events, [true]);
  await click(action('确定'));
  assert.deepEqual(events, [true, '09:35', false]);
  assert.equal(trigger().textContent, '09:35');
  assert.deepEqual(submitted(), ['09:35']);
  assert.equal(document.activeElement, trigger());
  await click(trigger());
  await click(option('hour', '10'));
  assert.equal(draft(), '10:35');
  await key('Escape');
  assert.equal(document.activeElement, trigger());
  await click(trigger());
  assert.equal(draft(), '09:35');
  assert.deepEqual(events, [true, '09:35', false, true, false, true]);
});

test('overnight hours keep valid minutes and fall back to the first available minute at the boundary', async () => {
  await render(
    <TimePicker
      label="Night shift"
      defaultOpen
      defaultValue="23:45"
      min="22:15"
      max="01:15"
      step={900}
      isTimeDisabled={(time) => time === '01:00'}
    />,
  );
  assert.equal(option('hour', '02').getAttribute('aria-disabled'), 'true');
  await click(option('hour', '02'));
  assert.equal(draft(), '23:45');
  await key('ArrowDown');
  assert.equal(draft(), '00:45');
  await click(option('hour', '01'));
  assert.equal(draft(), '01:15');
  await click(option('minute', '00'));
  assert.equal(draft(), '01:15');
  await click(option('hour', '22'));
  assert.equal(option('minute', '00').getAttribute('aria-disabled'), 'true');
  assert.deepEqual(
    Array.from(column('minute').querySelectorAll('[role=option]'), (node) => node.textContent),
    ['00', '15', '30', '45'],
  );
  assert.equal(draft(), '22:15');
  await click(action('确定'));
  assert.equal(trigger().textContent, '22:15');
});

test('column navigation skips disabled seconds and unavailable minutes, then Enter commits the draft', async () => {
  const changes: string[] = [];
  await render(
    <TimePicker
      label="Start"
      showSeconds
      defaultOpen
      defaultValue="09:10:00"
      min="09:10:00"
      max="09:12:40"
      step={15}
      isTimeDisabled={(time) => time.startsWith('09:11:') || time === '09:10:15'}
      onValueChange={(time) => changes.push(time)}
    />,
  );
  await key('ArrowRight');
  assert.equal(document.activeElement, column('minute'));
  assert.equal(option('minute', '11').getAttribute('aria-disabled'), 'true');
  await key('ArrowRight');
  assert.equal(document.activeElement, column('second'));
  await key('ArrowDown');
  assert.equal(draft(), '09:10:30');
  await key('End');
  assert.equal(draft(), '09:10:45');
  await key('ArrowLeft');
  await key('ArrowDown');
  assert.equal(draft(), '09:12:00');
  await key('ArrowRight');
  await key('End');
  assert.equal(draft(), '09:12:30');
  await key('Home');
  assert.equal(draft(), '09:12:00');
  await key('ArrowDown');
  assert.deepEqual(changes, []);
  await key('Enter');
  assert.deepEqual(changes, ['09:12:15']);
  assert.equal(document.activeElement, trigger());
});

test('controlled parents can decline the time and visibility requests independently', async () => {
  const events: (string | boolean)[] = [];
  const view = (value: string, open: boolean) => (
    <TimePicker
      label="Alarm"
      value={value}
      open={open}
      onValueChange={(next) => events.push(next)}
      onOpenChange={(next) => events.push(next)}
    />
  );
  await render(view('07:30', false));
  await click(trigger());
  assert.equal(trigger().getAttribute('aria-expanded'), 'false');
  await render(view('07:30', true));
  await click(option('minute', '45'));
  await click(action('确定'));
  assert.deepEqual(events, [true, '07:45', false]);
  assert.equal(trigger().textContent, '07:30');
  assert.ok(!panel().hidden);
  await render(view('07:45', true));
  assert.equal(trigger().textContent, '07:45');
  assert.ok(!panel().hidden);
  await render(view('07:45', false));
  assert.ok(panel().hidden);
  assert.deepEqual(events, [true, '07:45', false]);
});

test('clear submits an empty time, cancelled reset preserves it and disabled controls are omitted', async () => {
  const changes: string[] = [];
  const view = (disabled: boolean) => (
    <>
      <form id="trip" />
      <TimePicker
        label="Departure"
        form="trip"
        name="departure"
        defaultValue="14:25"
        disabled={disabled}
        onValueChange={(next) => changes.push(next)}
      />
    </>
  );
  await render(view(false));
  const form = trigger().form;
  assert.ok(form);
  await click(trigger());
  await click(action('清空'));
  assert.deepEqual(submitted(), ['']);
  assert.equal(document.activeElement, trigger());
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  await act(async () => form.reset());
  assert.deepEqual(submitted(), ['']);
  await act(async () => form.reset());
  assert.deepEqual(submitted(), ['14:25']);
  await render(view(true));
  assert.ok(trigger().disabled);
  assert.deepEqual(submitted(), []);
  assert.deepEqual(changes, ['']);
});

function Parts({ cancel }: { cancel: boolean }) {
  const picker = useTimePicker({ defaultValue: '10:30', step: 900 });
  return (
    <>
      <TimePickerTrigger
        picker={picker}
        label="First"
        data-ui-motion="none"
        onClick={(event) => {
          if (cancel) event.preventDefault();
        }}
      >
        Pick
      </TimePickerTrigger>
      <Portal container={host}>
        <TimePickerContent picker={picker} label="First" data-ui-motion="custom" />
      </Portal>
      <TimePicker label="Other" defaultValue="11:15" />
    </>
  );
}

test('separate parts respect cancellation, motion overrides, instance isolation and a custom portal', async () => {
  await render(<Parts cancel />);
  await click(trigger());
  assert.ok(host.contains(panel()) && panel().hidden);
  assert.equal(trigger().dataset.uiMotion, 'none');
  assert.equal(panel().dataset.uiMotion, 'custom');
  await render(<Parts cancel={false} />);
  await click(trigger());
  await key('ArrowRight');
  await key('ArrowDown');
  const minutes = column('minute');
  assert.equal(minutes.getAttribute('aria-activedescendant'), option('minute', '45').id);
  await key('Enter');
  assert.equal(trigger().getAttribute('aria-label'), 'First，10:45');
  assert.equal(trigger().textContent, 'Pick');
  assert.equal(host.querySelector('[aria-label^=Other]')?.textContent, '11:15');
});

function ClockActions({ changes }: { changes: string[] }) {
  const picker = useTimePicker({
    defaultValue: '08:15',
    min: '07:15',
    max: '10:45',
    step: 1800,
    onValueChange: (next) => changes.push(next),
  });
  return (
    <button
      type="button"
      onClick={() => {
        picker.select('hour', 9);
        picker.move('minute', 'ArrowDown');
        picker.select('minute', 30);
        picker.select('second', 20);
        picker.select('hour', 11);
        picker.confirm();
        picker.confirm();
        picker.move('hour', 'ArrowDown');
        picker.confirm();
        picker.clear();
        picker.clear();
        picker.confirm();
      }}
    >
      {picker.value}
    </button>
  );
}

test('consecutive hook calls see the latest selection, commit once and ignore invalid units and steps', async () => {
  const changes: string[] = [];
  await render(<ClockActions changes={changes} />);
  const button = host.querySelector('button');
  assert.ok(button);
  await click(button);
  assert.equal(button.textContent, '07:15');
  assert.deepEqual(changes, ['09:45', '10:45', '', '07:15']);
});

function SingleColumn() {
  const picker = useTimePicker({ defaultOpen: true, defaultValue: '08:05:30', step: 90 });
  return (
    <TimePickerColumn
      picker={picker}
      unit="minute"
      onKeyDown={(event) => {
        if (event.key === 'ArrowDown') event.preventDefault();
      }}
    />
  );
}

test('a standalone column preserves cancelled keys and honors a non-divisor step', async () => {
  await render(<SingleColumn />);
  const list = host.querySelector<HTMLElement>('[role=listbox]');
  assert.ok(list);
  list.focus();
  const current = () => list.querySelector('[aria-selected=true]')?.textContent;
  assert.equal(current(), '00');
  await key('ArrowDown');
  assert.equal(current(), '00');
  await key('End');
  assert.equal(current(), '58');
});

test('external value changes replace a pending edit and new restrictions cannot commit stale times', async () => {
  const changes: string[] = [];
  const view = (value: string, locked: boolean) => (
    <TimePicker
      label="Trip"
      defaultOpen
      value={value}
      step={900}
      isTimeDisabled={() => locked}
      onValueChange={(next) => changes.push(next)}
    />
  );
  await render(view('09:15', false));
  await click(option('minute', '45'));
  await render(view('10:30', false));
  assert.equal(draft(), '10:30');
  await click(option('hour', '14'));
  await render(view('10:30', true));
  assert.equal(draft(), '');
  assert.ok(action('确定').disabled);
  await key('Enter');
  assert.ok(!panel().hidden);
  await render(view('10:30', false));
  assert.equal(draft(), '10:30');
  assert.deepEqual(changes, []);
});

test('read-only values stay submittable and second precision is inferred from the step', async () => {
  const changes: string[] = [];
  await render(
    <form>
      <TimePicker
        label="Trip"
        name="departure"
        defaultOpen
        step={10}
        defaultValue="09:30:20"
        readOnly
        onValueChange={(next) => changes.push(next)}
      />
    </form>,
  );
  assert.equal(draft(), '09:30:20');
  assert.ok(action('确定').disabled && action('清空').disabled);
  await key('ArrowDown');
  await click(option('second', '40'));
  assert.deepEqual(submitted(), ['09:30:20']);
  assert.deepEqual(changes, []);
});

test('closed pickers avoid scanning disabled times and an empty range has no selectable fallback', async () => {
  let checks = 0;
  const view = (
    <TimePicker
      label="Locked"
      showSeconds
      isTimeDisabled={() => {
        checks++;
        return true;
      }}
    />
  );
  renderToString(view);
  await render(view);
  assert.equal(checks, 0);
  await click(trigger());
  assert.equal(draft(), '');
  assert.ok(action('确定').disabled);
  assert.ok(!panel().querySelector('[role=option]:enabled'));
});

test('removing the focused seconds column returns focus to minutes', async () => {
  const view = (seconds: boolean) => (
    <TimePicker
      label="Time"
      defaultOpen
      showSeconds={seconds}
      value="12:00"
      onValueChange={() => {}}
    />
  );
  await render(view(true));
  await key('ArrowRight');
  await key('ArrowRight');
  assert.ok(document.activeElement === column('second'));
  await render(view(false));
  assert.ok(document.activeElement === column('minute'));
});

test('invalid times, fractional steps and changing ownership fail explicitly', async () => {
  for (const options of [
    { min: '24:10' },
    { defaultValue: '10:15:03.12' },
    { step: 0.5 },
    { step: 0 },
    { step: 5, showSeconds: false },
  ]) {
    assert.throws(() => renderToString(<TimePicker label="Time" {...options} />), RangeError);
  }
  await render(<TimePicker label="Trip" />);
  await assert.rejects(
    render(<TimePicker label="Trip" value="" onValueChange={() => {}} />),
    /cannot switch/,
  );
});

test('SSR renders the committed time and hydration reuses the trigger and input before mounting the columns', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-time-picker.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const original = trigger();
  const input = host.querySelector('input[name="departure"]');
  assert.ok(input);
  assert.equal(original.textContent, '07:45:20');
  assert.deepEqual(submitted(), ['07:45:20']);
  assert.equal(host.querySelector('[role=dialog]'), null);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(
        host,
        <StrictMode>
          <ServerTimePicker />
        </StrictMode>,
        {
          onRecoverableError: (error) => errors.push(error),
        },
      );
    });
    assert.equal(trigger(), original);
    assert.ok(host.contains(input));
    const dialog = panel();
    assert.equal(document.activeElement, column('hour'));
    assert.equal(draft(), '07:45:20');
    await click(option('second', '21'));
    await click(action('确定'));
    assert.deepEqual(submitted(), ['07:45:21']);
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
