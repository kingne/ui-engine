import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  AspectRatio,
  ButtonGroup,
  Flex,
  Grid,
  InputGroup,
  InputGroupAddon,
  Label,
  NativeSelect,
  ScrollArea,
} from '@kingne/ui-engine-react/ui';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { ServerLayoutKit } from './fixtures/ssr-layout-kit';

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

test('flex and grid preserve caller styles, refs and responsive column expressions', async () => {
  const grid = createRef<HTMLDivElement>();
  const flex = createRef<HTMLDivElement>();
  const media = createRef<HTMLDivElement>();
  await render(
    <Grid ref={grid} columns={3} gap={10} className="dashboard">
      <Flex
        ref={flex}
        direction="column"
        gap={4}
        align="center"
        wrap="wrap"
        style={{ gap: '1rem' }}
      >
        <AspectRatio ref={media} ratio={3 / 2} style={{ maxWidth: 360 }} />
      </Flex>
    </Grid>,
  );
  assert.ok(grid.current);
  assert.ok(grid.current.classList.contains('dashboard'));
  assert.equal(grid.current.style.gridTemplateColumns, 'repeat(3, minmax(0, 1fr))');
  assert.equal(grid.current.style.gap, '10px');
  assert.equal(flex.current?.style.flexDirection, 'column');
  assert.equal(flex.current?.style.alignItems, 'center');
  assert.equal(flex.current?.style.flexWrap, 'wrap');
  assert.equal(flex.current?.style.gap, '1rem');
  assert.equal(media.current?.style.aspectRatio, '1.5');
  assert.equal(media.current?.style.maxWidth, '360px');
  await render(<Grid columns="repeat(auto-fit, minmax(8rem, 1fr))" ref={grid} />);
  assert.equal(grid.current?.style.gridTemplateColumns, 'repeat(auto-fit, minmax(8rem, 1fr))');
  assert.equal(flex.current, null);
});

test('invalid numeric columns and ratios fail before emitting unusable styles', () => {
  for (const value of [0, -1, Infinity, NaN]) {
    assert.throws(() => renderToString(<Grid columns={value} />), RangeError);
    assert.throws(() => renderToString(<AspectRatio ratio={value} />), RangeError);
  }
  assert.throws(() => renderToString(<Grid columns={2.5} />), RangeError);
});

test('fieldset grouping respects native disabled controls, label association, validation, submission and reset', async () => {
  let clicks = 0;
  const record = () => {
    clicks += 1;
  };
  const label = createRef<HTMLLabelElement>();
  const select = createRef<HTMLSelectElement>();
  function formView(disabled: boolean) {
    return (
      <form>
        <Label ref={label} htmlFor="city" required>
          City
        </Label>
        <InputGroup disabled={disabled} aria-label="Destination" data-ui-motion="none">
          <InputGroupAddon>To</InputGroupAddon>
          <NativeSelect id="city" ref={select} name="city" defaultValue="" required>
            <option value="">Choose a city</option>
            <option value="sh">Shanghai</option>
          </NativeSelect>
        </InputGroup>
        <ButtonGroup aria-label="Actions" orientation="vertical" disabled={disabled}>
          <button type="button" onClick={record}>
            Book
          </button>
        </ButtonGroup>
      </form>
    );
  }
  await render(formView(false));
  const form = host.querySelector('form');
  const button = host.querySelector('button');
  assert.ok(form && button && select.current && label.current);
  assert.equal(label.current.control, select.current);
  assert.equal(label.current.querySelector('[aria-hidden=true]')?.textContent, '*');
  assert.equal(button.parentElement?.dataset.orientation, 'vertical');
  assert.equal(select.current.parentElement?.dataset.uiMotion, 'none');
  assert.equal(select.current.dataset.uiMotion, 'colors');
  assert.equal(form.checkValidity(), false);
  select.current.value = 'sh';
  assert.equal(new window.FormData(form).get('city'), 'sh');
  assert.equal(form.checkValidity(), true);
  button.click();
  await render(formView(true));
  button.click();
  assert.equal(clicks, 1);
  assert.equal(new window.FormData(form).has('city'), false);
  form.reset();
  assert.equal(select.current.value, '');
});

test('native selection stays controlled when rejected and supports multiple values', async () => {
  const requests: string[][] = [];
  const view = (values: string[]) => (
    <form>
      <NativeSelect
        aria-label="Roles"
        name="roles"
        multiple
        value={values}
        onChange={(event) =>
          requests.push(Array.from(event.currentTarget.selectedOptions, (item) => item.value))
        }
      >
        <option value="editor">Editor</option>
        <option value="reviewer">Reviewer</option>
      </NativeSelect>
    </form>
  );
  await render(view(['editor']));
  const form = host.querySelector('form');
  const select = host.querySelector('select');
  const option = select?.options[1];
  assert.ok(form && select && option);
  await act(async () => {
    option.selected = true;
    select.dispatchEvent(new window.Event('change', { bubbles: true }));
  });
  assert.deepEqual(requests, [['editor', 'reviewer']]);
  assert.deepEqual(new window.FormData(form).getAll('roles'), ['editor']);
  await render(view(['editor', 'reviewer']));
  assert.deepEqual(new window.FormData(form).getAll('roles'), ['editor', 'reviewer']);
});

test('named scroll regions accept keyboard focus and forward scroll and tabIndex', async () => {
  let scrolls = 0;
  const region = createRef<HTMLElement>();
  await render(
    <ScrollArea
      aria-label="Projects"
      orientation="both"
      ref={region}
      onScroll={() => {
        scrolls += 1;
      }}
    />,
  );
  assert.ok(region.current);
  region.current.focus();
  assert.equal(document.activeElement, region.current);
  assert.equal(region.current.dataset.orientation, 'both');
  region.current.dispatchEvent(new window.Event('scroll'));
  assert.equal(scrolls, 1);
  await render(<ScrollArea aria-label="Projects" tabIndex={-1} ref={region} />);
  assert.equal(region.current.tabIndex, -1);
});

test('all layout demos hydrate existing nodes and preserve independent control behavior', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-layout-kit.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const nodes = Array.from(host.children);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerLayoutKit />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.equal(host.childElementCount, nodes.length);
    for (const [i, node] of nodes.entries()) assert.equal(node, host.children[i]);
    assert.equal(host.querySelectorAll('kbd > kbd').length, 3);
    assert.ok(host.querySelector('blockquote'));
    const format = host.querySelector<HTMLButtonElement>('button[aria-label="斜体"]');
    const checkbox = host.querySelector<HTMLInputElement>('label input');
    const permission = host.querySelector<HTMLInputElement>('[role=switch]');
    assert.ok(format && checkbox && permission);
    await act(async () => {
      format.click();
      checkbox.labels?.[0]?.click();
      permission.click();
    });
    assert.equal(format.getAttribute('aria-pressed'), 'true');
    assert.equal(checkbox.checked, true);
    assert.equal(permission.checked, false);
  } finally {
    warnings.mockRestore();
  }
});
