import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  Carousel,
  CarouselButton,
  CarouselSlide,
  ColorPicker,
  Resizable,
  ResizableHandle,
  ResizablePanel,
  ToggleGroup,
  ToggleGroupItem,
  useCarousel,
  useColorPicker,
  useResizable,
  useToggleGroup,
} from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { ServerInteractionKit } from './fixtures/ssr-interaction-kit';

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

function find(selector: string) {
  const element = host.querySelector<HTMLElement>(selector);
  assert.ok(element, selector);
  return element;
}

async function click(selector: string) {
  await act(async () => find(selector).click());
}

async function key(selector: string, key: string) {
  const event = new window.KeyboardEvent('keydown', { bubbles: true, cancelable: true, key });
  await act(async () => {
    find(selector).dispatchEvent(event);
  });
  return event.defaultPrevented;
}

async function pick(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
  assert.ok(setter);
  await act(async () => {
    setter.call(input, value);
    input.dispatchEvent(new window.Event('input', { bubbles: true, cancelable: true }));
  });
}

const slides = ['First', 'Second', 'Last'];
const activeSlide = '[aria-roledescription="幻灯片"]:not([hidden])';
const next = 'button[aria-label="下一张"]';

test('carousel wraps on arrows, handles boundaries and follows a shrinking set of slides', async () => {
  const calls: number[] = [];
  const view = (items: string[], loop = true) => (
    <Carousel
      label="Project"
      slides={items}
      loop={loop}
      onIndexChange={(index) => calls.push(index)}
    />
  );
  await render(view(slides));
  assert.ok(await key('section', 'ArrowLeft'));
  assert.equal(find(activeSlide).textContent, 'Last');
  await click(next);
  assert.equal(find(activeSlide).textContent, 'First');
  await key(next, 'End');
  await render(view(slides, false));
  assert.equal(find(next).getAttribute('aria-disabled'), 'true');
  await click(next);
  assert.deepEqual(calls, [2, 0, 2]);
  await render(view(['Only']));
  assert.equal(find(activeSlide).textContent, 'Only');
  assert.equal(host.querySelector('button'), null);
  await render(view(slides));
  assert.equal(find(activeSlide).textContent, 'First');
  await render(view([]));
  assert.equal(host.querySelector(activeSlide), null);
  assert.deepEqual(calls, [2, 0, 2]);
});

test('controlled carousel defers to the parent and leaves arrow keys inside slide controls alone', async () => {
  const calls: number[] = [];
  await render(
    <Carousel
      dir="rtl"
      label="Examples"
      index={0}
      slides={[<input key="code" aria-label="Code" />, 'Second', 'Third']}
      onIndexChange={(index) => calls.push(index)}
    />,
  );
  assert.equal(await key('input', 'ArrowLeft'), false);
  await key('section', 'ArrowRight');
  await click(next);
  assert.deepEqual(calls, [2, 1]);
  assert.ok(find(activeSlide).contains(find('input')));
});

function CarouselParts({ calls }: { calls: number[] }) {
  const carousel = useCarousel({ count: 3, onIndexChange: (index) => calls.push(index) });
  return (
    <>
      <CarouselButton
        carousel={carousel}
        target="next"
        onClick={(event) => event.preventDefault()}
      />
      <button
        type="button"
        id="move"
        onClick={() => {
          carousel.next();
          carousel.next();
          carousel.goTo(8);
        }}
      >
        Move
      </button>
      <CarouselSlide carousel={carousel} index={2}>
        Last
      </CarouselSlide>
    </>
  );
}

test('carousel parts can be placed independently and canceled while consecutive moves see fresh state', async () => {
  const calls: number[] = [];
  await render(<CarouselParts calls={calls} />);
  await click(next);
  assert.deepEqual(calls, []);
  await click('#move');
  assert.deepEqual(calls, [1, 2]);
  assert.equal(find(activeSlide).textContent, 'Last');
});

const items = [
  { label: 'Bold', value: 'b' },
  { label: 'Italic', value: 'i', disabled: true },
  { label: 'Underline', value: 'u' },
];

test('single toggles have a roving tab stop, skip disabled options and clear the pressed item', async () => {
  const values: (string | null)[] = [];
  await render(
    <ToggleGroup
      label="Format"
      items={items}
      defaultValue="b"
      onValueChange={(value) => values.push(value)}
    />,
  );
  const bold = find('button:first-child');
  const underline = find('button:last-child');
  assert.equal(bold.tabIndex, 0);
  await key('button:first-child', 'ArrowRight');
  assert.equal(document.activeElement, underline);
  assert.equal(underline.tabIndex, 0);
  assert.equal(bold.getAttribute('aria-pressed'), 'true');
  await click('[disabled]');
  await click('button:last-child');
  await click('button:last-child');
  assert.deepEqual(values, ['u', null]);
  assert.equal(host.querySelector('[aria-pressed=true]'), null);
});

test('toggle navigation follows reordered options and keeps disabled selections', async () => {
  const choices = [
    { value: '', label: 'First' },
    { value: 'locked', label: 'Locked', disabled: true },
    { value: 'last', label: 'Last' },
  ];
  const view = (data: typeof choices, disabled = false) => (
    <ToggleGroup
      label="Options"
      items={data}
      type="multiple"
      defaultValue={['locked']}
      disabled={disabled}
    />
  );
  await render(view(choices));
  await key('button:first-child', 'ArrowRight');
  assert.equal(document.activeElement?.textContent, 'Last');
  assert.equal(find('button:disabled').getAttribute('aria-pressed'), 'true');
  await render(view(choices, true));
  assert.equal(host.querySelectorAll('button:disabled').length, 3);
  const reordered = [...choices].reverse();
  await render(view(reordered));
  await key('button:last-child', 'Home');
  assert.equal(document.activeElement?.textContent, 'Last');
  assert.equal(find('button:last-child').getAttribute('aria-pressed'), 'false');
  assert.throws(
    () => renderToString(view([{ value: '', label: 'Duplicate', disabled: true }, ...choices])),
    /Duplicate toggle value/,
  );
});

test('controlled multiple toggles report options in item order and do not mutate the supplied array', async () => {
  const values: (readonly string[])[] = [];
  const selected = Object.freeze(['u']);
  await render(
    <ToggleGroup
      label="Format"
      type="multiple"
      value={selected}
      orientation="vertical"
      items={items}
      onValueChange={(value) => values.push(value)}
    />,
  );
  assert.equal(await key('button:last-child', 'ArrowLeft'), false);
  await key('button:last-child', 'ArrowDown');
  assert.equal(document.activeElement, find('button:first-child'));
  await click('button:first-child');
  await click('button:last-child');
  assert.deepEqual(values, [['b', 'u'], []]);
  assert.equal(find('button:last-child').getAttribute('aria-pressed'), 'true');
  assert.deepEqual(selected, ['u']);
});

function ToggleParts({ full, values }: { full: boolean; values: (readonly string[])[] }) {
  const group = useToggleGroup({
    items: full ? items : items.slice(1),
    type: 'multiple',
    onValueChange: (v) => values.push(v),
  });
  return (
    <>
      <button
        type="button"
        id="both"
        onClick={() => {
          group.toggle('u');
          group.toggle('i');
          group.toggle('b');
        }}
      >
        Apply
      </button>
      {full && (
        <ToggleGroupItem
          group={group}
          id="bold"
          value="b"
          onClick={(event) => event.preventDefault()}
        >
          Bold
        </ToggleGroupItem>
      )}
      <ToggleGroupItem group={group} value="u">
        Underline
      </ToggleGroupItem>
    </>
  );
}

test('independent toggle parts honor cancellation, rapid hook calls and item removal', async () => {
  const values: (readonly string[])[] = [];
  await render(<ToggleParts values={values} full />);
  await click('#bold');
  await click('#both');
  assert.equal(find('#bold').getAttribute('aria-pressed'), 'true');
  await render(<ToggleParts values={values} full={false} />);
  await render(<ToggleParts values={values} full />);
  assert.equal(find('#bold').getAttribute('aria-pressed'), 'false');
  assert.deepEqual(values, [['u'], ['b', 'u']]);
});

const handle = '[role="separator"]';

test('resizable exposes its first panel, snaps to stepped sizes and respects axis and RTL', async () => {
  const sizes: number[] = [];
  const view = (orientation: 'horizontal' | 'vertical') => (
    <Resizable
      label="Outline"
      dir="rtl"
      first="List"
      second="Preview"
      orientation={orientation}
      min={20}
      max={80}
      defaultValue={35}
      step={5}
      onValueChange={(value) => sizes.push(value)}
    />
  );
  await render(view('horizontal'));
  const separator = find(handle);
  const controlled = separator.getAttribute('aria-controls');
  assert.ok(controlled);
  assert.equal(document.getElementById(controlled)?.textContent, 'List');
  assert.equal(separator.getAttribute('aria-orientation'), 'vertical');
  assert.equal(await key(handle, 'ArrowDown'), false);
  await key(handle, 'ArrowLeft');
  await key(handle, 'End');
  await key(handle, 'ArrowLeft');
  await render(view('vertical'));
  assert.equal(separator.getAttribute('aria-orientation'), 'horizontal');
  await key(handle, 'ArrowUp');
  await key(handle, 'Home');
  assert.deepEqual(sizes, [40, 80, 75, 20]);
  assert.equal(separator.getAttribute('aria-valuenow'), '20');
});

test('resizable tracks only one pointer, releases capture on cancellation, disabling and unmount', async () => {
  const sizes: number[] = [];
  const view = (disabled = false) => (
    <Resizable
      label="List"
      first="A"
      second="B"
      disabled={disabled}
      onValueChange={(value) => sizes.push(value)}
    />
  );
  await render(view());
  const bar = find(handle);
  let captured: number | null = null;
  Object.defineProperty(bar.parentElement, 'clientWidth', { value: 212 });
  Object.defineProperty(bar, 'offsetWidth', { value: 12 });
  bar.setPointerCapture = (id) => {
    captured = id;
  };
  bar.hasPointerCapture = (id) => id === captured;
  bar.releasePointerCapture = () => {
    captured = null;
  };
  async function pointer(type: string, x: number, id = 1) {
    const event = new window.MouseEvent(type, { clientX: x, bubbles: true, cancelable: true });
    Object.defineProperty(event, 'pointerId', { value: id });
    await act(async () => {
      bar.dispatchEvent(event);
    });
  }
  await pointer('pointerdown', 100);
  assert.equal(captured, 1);
  await pointer('pointermove', 100, 2);
  await pointer('pointermove', 140);
  await pointer('pointermove', 260);
  await pointer('pointercancel', 260);
  assert.equal(captured, null);
  await pointer('pointermove', 40);
  await pointer('pointerdown', 180);
  await render(view(true));
  assert.equal(captured, null);
  await key(handle, 'ArrowLeft');
  await render(view());
  await pointer('pointerdown', 180);
  assert.equal(captured, 1);
  await render(null);
  assert.equal(captured, null);
  assert.deepEqual(sizes, [70, 90]);
});

function Split({ sizes }: { sizes: number[] }) {
  const resizable = useResizable({ value: 40, onValueChange: (n) => sizes.push(n) });
  return (
    <div style={resizable.style}>
      <ResizablePanel resizable={resizable} side="first">
        A
      </ResizablePanel>
      <ResizableHandle
        label="A"
        resizable={resizable}
        onKeyDown={(event) => {
          if (event.key === 'End') event.preventDefault();
        }}
      />
      <ResizablePanel resizable={resizable} side="second">
        B
      </ResizablePanel>
    </div>
  );
}

test('custom resizable panels and handle honor cancellation and controlled rejection', async () => {
  const sizes: number[] = [];
  await render(<Split sizes={sizes} />);
  await key(handle, 'End');
  await key(handle, 'ArrowRight');
  assert.deepEqual(sizes, [41]);
  assert.equal(find(handle).getAttribute('aria-valuetext'), '40%');
});

test('color input respects form ownership, reset cancellation, disabled state and native change cancellation', async () => {
  const inputRef = createRef<HTMLInputElement>();
  const colors: string[] = [];
  const view = (locked = false) => (
    <>
      <form id="settings" />
      <ColorPicker
        ref={inputRef}
        form="settings"
        name="color"
        aria-label="Brand"
        defaultValue="#FF00AA"
        disabled={locked}
        onChange={(event) => {
          if (event.currentTarget.value === '#bbbbbb') event.preventDefault();
        }}
        onValueChange={(color) => colors.push(color)}
      />
    </>
  );
  await render(view());
  const input = inputRef.current;
  const form = host.querySelector('form');
  assert.ok(input && form);
  assert.equal(input.type, 'color');
  assert.equal(input.value, '#ff00aa');
  await pick(input, '#bbbbbb');
  assert.equal(input.value, '#ff00aa');
  await pick(input, '#123456');
  assert.equal(new window.FormData(form).get('color'), '#123456');
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  await act(async () => form.reset());
  assert.equal(input.value, '#123456');
  await act(async () => form.reset());
  assert.equal(input.value, '#ff00aa');
  await pick(input, '#123456');
  await render(view(true));
  assert.equal(new window.FormData(form).has('color'), false);
  assert.deepEqual(colors, ['#123456', '#123456']);
});

function Swatch({ calls }: { calls: string[] }) {
  const color = useColorPicker({ onValueChange: (value) => calls.push(value) });
  return (
    <button
      type="button"
      onClick={() => {
        color.setValue('#AABBFF');
        color.setValue('#aabbff');
      }}
    >
      {color.value}
    </button>
  );
}

test('controlled color allows a parent to reject changes, hook actions normalize and ignore duplicates', async () => {
  const calls: string[] = [];
  await render(
    <>
      <ColorPicker
        value="#11CCDD"
        aria-label="Brand"
        onValueChange={(color) => calls.push(color)}
      />
      <Swatch calls={calls} />
    </>,
  );
  const input = host.querySelector('input');
  assert.ok(input);
  await pick(input, '#345678');
  assert.equal(input.value, '#11ccdd');
  await click('button');
  assert.equal(find('button').textContent, '#aabbff');
  assert.deepEqual(calls, ['#345678', '#aabbff']);
});

test('invalid configuration fails before rendering and selection ownership remains stable', async () => {
  assert.throws(() => renderToString(<ColorPicker defaultValue="#123" />), /#rrggbb/);
  assert.throws(
    () => renderToString(<Carousel label="Slides" slides={slides} defaultIndex={1.3} />),
    /integer/,
  );
  assert.throws(
    () => renderToString(<Resizable label="Files" first="A" second="B" min={-1} />),
    /percentages/,
  );
  assert.throws(
    () => renderToString(<ToggleGroup label="Tags" items={[...items, ...items]} />),
    /Duplicate/,
  );
  await render(<ToggleGroup label="Tags" items={items} />);
  await assert.rejects(
    render(<ToggleGroup label="Tags" items={items} value="b" onValueChange={() => {}} />),
    /cannot switch/,
  );
});

test('all four styled components hydrate without browser globals on the server and retain native controls', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-interaction-kit.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const controls = [find('section'), find(handle), find('fieldset'), find('input')];
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerInteractionKit />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    for (const control of controls) assert.ok(host.contains(control));
    await click(next);
    assert.equal(find(activeSlide).textContent, 'Evening');
    await click('fieldset button:last-child');
    assert.equal(find('fieldset [aria-pressed="true"]').textContent, 'Right');
    await key(handle, 'ArrowRight');
    assert.equal(find(handle).getAttribute('aria-valuenow'), '51');
    const input = host.querySelector('input');
    assert.ok(input);
    assert.equal(input.dataset.uiMotion, 'colors');
    await pick(input, '#ff99cc');
    assert.equal(input.value, '#ff99cc');
    await act(async () => input.form?.reset());
    assert.equal(input.value, '#aa33cc');
  } finally {
    warnings.mockRestore();
  }
});
