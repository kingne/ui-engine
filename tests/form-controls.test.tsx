import './dom';
import { afterEach, beforeEach, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  FileInput,
  FormField,
  RadioGroupRoot,
  Rating,
  RatingItem,
  TimeInput,
  useRating,
  useTimeInput,
} from '@kingne/ui-engine-react';
import { SegmentedControl } from '@kingne/ui-engine-react/ui';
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
function find<T extends HTMLElement = HTMLInputElement>(selector: string) {
  const element = host.querySelector<T>(selector);
  assert.ok(element, selector);
  return element;
}
async function edit(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
  assert.ok(setter);
  await act(async () => {
    setter.call(input, value);
    input.dispatchEvent(new window.Event('input', { bubbles: true, cancelable: true }));
  });
}
async function key(input: HTMLInputElement, key: string) {
  input.focus();
  const event = new window.KeyboardEvent('keydown', { bubbles: true, cancelable: true, key });
  await act(async () => {
    input.dispatchEvent(event);
  });
  assert.ok(event.defaultPrevented);
}

test('FormField links distinct labels, descriptions and errors and removes stale references', async () => {
  const view = (error: string) => (
    <>
      <FormField label="Start" description="Local time" error={error} controlId="start" required>
        {(control) => <TimeInput {...control} />}
      </FormField>
      <FormField label="End">{(control) => <input {...control} name="end" />}</FormField>
    </>
  );
  await render(view('Choose a time'));
  const input = find('#start');
  const other = find('[name=end]');
  assert.notEqual(input.id, other.id);
  assert.equal(input.labels?.[0]?.htmlFor, input.id);
  assert.equal(other.labels?.[0]?.textContent, 'End');
  assert.ok(input.required && !other.required);
  assert.equal(input.getAttribute('aria-invalid'), 'true');
  const descriptions = input.getAttribute('aria-describedby')?.split(' ');
  assert.deepEqual(
    descriptions?.map((id) => document.getElementById(id)?.textContent),
    ['Local time', 'Choose a time'],
  );
  assert.equal(other.hasAttribute('aria-describedby'), false);
  await render(view(''));
  assert.equal(input.hasAttribute('aria-invalid'), false);
  assert.equal(input.getAttribute('aria-describedby'), descriptions?.[0]);
  assert.equal(host.querySelector('[role=alert]'), null);
});

test('TimeInput keeps range and step violations available to form validation, submits and resets', async () => {
  const changes: string[] = [];
  const ref = createRef<HTMLInputElement>();
  await render(
    <form>
      <TimeInput
        name="time"
        ref={ref}
        min="09:00"
        max="18:00"
        step={900}
        required
        defaultValue="09:15"
        onValueChange={(v) => changes.push(v)}
      />
    </form>,
  );
  const input = find('input');
  const form = find<HTMLFormElement>('form');
  assert.equal(input, ref.current);
  assert.equal(input.type, 'time');
  assert.equal(input.dataset.uiMotion, undefined);
  await edit(input, '08:45');
  assert.ok(input.validity.rangeUnderflow);
  await edit(input, '17:01');
  assert.ok(input.validity.stepMismatch);
  await edit(input, '');
  assert.ok(input.validity.valueMissing);
  await edit(input, '12:30');
  assert.ok(form.checkValidity());
  assert.equal(new window.FormData(form).get('time'), '12:30');
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  await act(async () => form.reset());
  assert.equal(input.value, '12:30');
  await act(async () => form.reset());
  assert.equal(input.value, '09:15');
  assert.deepEqual(changes, ['08:45', '17:01', '', '12:30']);
});

test('TimeInput supports controlled refusal, cancellation, locked fields and externally owned forms', async () => {
  const changes: string[] = [];
  const view = (mode: string) => (
    <>
      <form id="outside" />
      <TimeInput
        name="start"
        form="outside"
        value="23:50"
        min="22:00"
        max="06:00"
        disabled={mode === 'disabled'}
        readOnly={mode === 'readonly'}
        onChange={(event) => {
          if (mode === 'cancel') event.preventDefault();
        }}
        onValueChange={(v) => changes.push(v)}
      />
    </>
  );
  await render(view('normal'));
  const input = find('input');
  await edit(input, '01:30');
  assert.equal(input.value, '23:50');
  for (const mode of ['cancel', 'readonly', 'disabled']) {
    await render(view(mode));
    await edit(input, '02:30');
    assert.equal(input.value, '23:50');
  }
  assert.deepEqual(changes, ['01:30']);
  assert.equal(new window.FormData(find<HTMLFormElement>('form')).has('start'), false);
  await assert.rejects(
    render(
      <>
        <form id="outside" />
        <TimeInput />
      </>,
    ),
    /cannot switch/,
  );
});

function TimeActions({ changes }: { changes: string[] }) {
  const time = useTimeInput({ step: 'any', onValueChange: (v) => changes.push(v) });
  return (
    <button
      type="button"
      onClick={() => {
        time.setValue('24:00');
        time.setValue('00:00:01.125');
        time.setValue('00:00:01.125');
        time.clear();
        time.setValue('09:45');
      }}
    >
      {time.value}
    </button>
  );
}

test('useTimeInput reads consecutive writes immediately and rejects malformed wall-clock times', async () => {
  const changes: string[] = [];
  await render(<TimeActions changes={changes} />);
  const button = find<HTMLButtonElement>('button');
  await act(async () => button.click());
  assert.deepEqual(changes, ['00:00:01.125', '', '09:45']);
  assert.equal(button.textContent, '09:45');
  for (const value of ['9:00', '23:60', '12:30:60', '04:00:01.1234', '17:35Z']) {
    assert.throws(() => renderToString(<TimeInput defaultValue={value} />), RangeError);
  }
  assert.throws(() => renderToString(<TimeInput min="24:00" />), RangeError);
  assert.throws(() => renderToString(<TimeInput max="23:99" />), RangeError);
  assert.throws(() => renderToString(<TimeInput step={0} />), RangeError);
});

test('FileInput reports independent file snapshots, respects cancellation and clears without submitting', async () => {
  const ref = createRef<HTMLInputElement>();
  const changes: (readonly File[])[] = [];
  const view = (cancel = false, disabled = false) => (
    <form>
      <FileInput
        ref={ref}
        name="files"
        accept="image/*"
        required
        multiple
        clearable
        disabled={disabled}
        onChange={(event) => {
          if (cancel) event.preventDefault();
        }}
        onFilesChange={(files) => changes.push(files)}
      />
    </form>
  );
  await render(view());
  const input = find('input');
  const clear = find<HTMLButtonElement>('button');
  assert.equal(input, ref.current);
  assert.ok(input.multiple && input.validity.valueMissing);
  assert.equal(input.type, 'file');
  assert.equal(input.accept, 'image/*');
  assert.equal(clear.type, 'button');
  const list = [new window.File(['a'], 'a.png'), new window.File(['b'], 'b.png')];
  // JSDOM has no file chooser. Simulate the live list returned after a native selection.
  Object.defineProperty(input, 'files', { get: () => list, configurable: true });
  const change = () =>
    act(async () => {
      input.dispatchEvent(new window.Event('change', { bubbles: true, cancelable: true }));
    });
  await change();
  list.pop();
  assert.deepEqual(
    changes[0]?.map((file) => file.name),
    ['a.png', 'b.png'],
  );
  await render(view(true));
  await change();
  assert.equal(changes.length, 1);
  await act(async () => clear.click());
  assert.equal(document.activeElement, input);
  assert.deepEqual(changes[1], []);
  await render(view(false, true));
  assert.ok(clear.disabled && input.disabled);
  await change();
  assert.equal(changes.length, 2);
});

test('Rating uses one native radio group, exposes numeric scores, keyboard navigation and form reset', async () => {
  const changes: number[] = [];
  await render(
    <form>
      <Rating
        legend="Review"
        name="score"
        required
        defaultValue={2}
        onValueChange={(score) => changes.push(score)}
      />
    </form>,
  );
  const form = find<HTMLFormElement>('form');
  const selected = find('[value="2"]');
  assert.equal(selected.getAttribute('aria-label'), '2 星');
  assert.equal(host.querySelectorAll('[data-filled]').length, 2);
  assert.equal(host.querySelectorAll('[tabindex="0"]').length, 1);
  await key(selected, 'ArrowRight');
  assert.equal(document.activeElement, find('[value="3"]'));
  assert.equal(host.querySelectorAll('[data-filled]').length, 3);
  await key(find('[value="3"]'), 'End');
  assert.equal(new window.FormData(form).get('score'), '5');
  await act(async () => form.reset());
  assert.equal(new window.FormData(form).get('score'), '2');
  assert.equal(host.querySelectorAll('[data-filled]').length, 2);
  assert.deepEqual(changes, [3, 5]);
});

function Hearts({ changes, disabled = false }: { changes: number[]; disabled?: boolean }) {
  const rating = useRating({
    max: 3,
    value: null,
    onValueChange: (score) => changes.push(score),
    required: true,
    name: 'heart',
    disabled,
  });
  return (
    <RadioGroupRoot group={rating.group} legend="Hearts">
      {rating.scores.map((score) => (
        <RatingItem rating={rating} score={score} key={score} label={`Heart ${score}`}>
          ♥
        </RatingItem>
      ))}
    </RadioGroupRoot>
  );
}

test('custom Rating items support null, controlled refusal, disabled state and accessible names', async () => {
  const changes: number[] = [];
  await render(<Hearts changes={changes} />);
  const item = find('[aria-label="Heart 2"]');
  assert.ok(item.validity.valueMissing);
  await act(async () => item.click());
  assert.ok(!item.checked);
  assert.equal(host.querySelectorAll('[data-filled]').length, 0);
  await render(<Hearts changes={changes} disabled />);
  await act(async () => item.click());
  assert.deepEqual(changes, [2]);
  for (const max of [0, 1.5, 11])
    assert.throws(() => renderToString(<Rating legend="Score" max={max} />), RangeError);
  for (const score of [0, 1.5, 4])
    assert.throws(
      () => renderToString(<Rating legend="Score" max={3} defaultValue={score} />),
      RangeError,
    );
});

test('SegmentedControl skips disabled segments and preserves native form and motion behavior', async () => {
  const items = [
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month', disabled: true },
    { value: 'year', label: 'Year' },
  ];
  await render(
    <form>
      <SegmentedControl
        legend="Period"
        name="period"
        items={items}
        defaultValue="week"
        data-ui-motion="none"
      />
    </form>,
  );
  const form = find<HTMLFormElement>('form');
  assert.equal(find('fieldset').dataset.uiMotion, 'none');
  await key(find('[value=week]'), 'ArrowRight');
  assert.equal(document.activeElement, find('[value=year]'));
  assert.equal(new window.FormData(form).get('period'), 'year');
  await act(async () => form.reset());
  assert.equal(new window.FormData(form).get('period'), 'week');
});
