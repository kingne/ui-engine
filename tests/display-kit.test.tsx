import './dom';
import { afterEach, beforeEach, spyOn, test } from 'bun:test';
import assert from 'node:assert/strict';
import { Popconfirm as BareConfirm } from '@kingne/ui-engine-react';
import {
  CodeBlock,
  Descriptions,
  Image,
  Popconfirm,
  Result,
  Statistic,
  Tag,
  Timeline,
  Watermark,
} from '@kingne/ui-engine-react/ui';
import { act, createRef, type ReactNode, StrictMode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { ServerDisplayKit } from './fixtures/ssr-display-kit';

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

function button(text: string) {
  const node = Array.from(document.querySelectorAll('button')).find(
    (node) => node.textContent === text,
  );
  assert.ok(node, text);
  assert.equal(node.type, 'button');
  return node;
}

async function click(text: string) {
  await act(async () => button(text).click());
}

test('descriptions, statistic, timeline and result use semantic elements and stable order', async () => {
  const list = createRef<HTMLDListElement>();
  await render(
    <>
      <Descriptions
        ref={list}
        items={[
          { key: 'release', label: 'Release', value: <b>v2</b> },
          { key: 'owner', label: 'Owner', value: 'Me' },
        ]}
      />
      <Statistic label="In stock" value={1200.5} prefix="€" precision={2} suffix=" EUR">
        Updated
      </Statistic>
      <Statistic label="SKU" value="00017" />
      <Timeline
        items={[
          { key: 'sent', title: 'Sent', time: <time dateTime="12:00">noon</time> },
          { key: 'done', title: 'Done', description: 'Ready', tone: 'success' },
        ]}
      />
      <Result status="warning" title="Review" description="Before publishing">
        <a href="/review">Check</a>
      </Result>
    </>,
  );
  assert.ok(list.current);
  assert.deepEqual(
    Array.from(list.current.querySelectorAll('dt,dd'), (node) => node.textContent),
    ['Release', 'v2', 'Owner', 'Me'],
  );
  const [amount, sku] = host.querySelectorAll('data');
  assert.equal(amount?.value, '1200.5');
  assert.equal(amount?.textContent, '1,200.50');
  assert.equal(sku?.textContent, '00017');
  assert.deepEqual(
    Array.from(host.querySelectorAll('ol li'), (node) => node.textContent),
    ['Sentnoon', 'DoneReady'],
  );
  assert.equal(host.querySelector('[data-status=warning] a')?.textContent, 'Check');
});

test('watermarks escape text and own separate decorative pattern ids', async () => {
  await render(
    <>
      <Watermark text="<x>" tileWidth={120} tileHeight={60} rotate={0}>
        <a href="/go">Go</a>
      </Watermark>
      <Watermark text="Draft">Sample</Watermark>
    </>,
  );
  const [a, b] = host.querySelectorAll('pattern');
  assert.ok(a && b && a.id !== b.id);
  assert.equal(a.textContent, '<x>');
  assert.equal(a.getAttribute('width'), '120');
  assert.equal(a.getAttribute('patternTransform'), 'rotate(0)');
  assert.equal(a.closest('svg')?.getAttribute('aria-hidden'), 'true');
  assert.equal(host.querySelector('rect')?.getAttribute('fill'), `url(#${a.id})`);
  assert.equal(host.querySelector('a')?.closest('[aria-hidden]'), null);
  assert.throws(() => renderToString(<Watermark tileWidth={0} text="Draft" />), RangeError);
});

test('tag removal is a request and the native action does not submit forms', async () => {
  let calls = 0;
  let submits = 0;
  await render(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submits++;
      }}
    >
      <Tag tone="accent" onClose={() => calls++}>
        Design
      </Tag>
      <Tag>Read only</Tag>
    </form>,
  );
  assert.equal(host.querySelectorAll('button').length, 1);
  assert.equal(button('×').getAttribute('aria-label'), '移除Design');
  await click('×');
  assert.equal(calls, 1);
  assert.equal(submits, 0);
  assert.ok(host.textContent?.includes('Design'));
});

test('image fallback replaces srcSet once, honors preventDefault and resets on a new source', async () => {
  const ref = createRef<HTMLImageElement>();
  const display = (src: string, cancel = false) =>
    render(
      <Image
        alt="Cover"
        src={src}
        srcSet="/hd.jpg 2x"
        fallback="/fallback.jpg"
        ref={ref}
        onError={(event) => {
          if (cancel) event.preventDefault();
        }}
      />,
    );
  const fail = () =>
    act(async () => {
      ref.current?.dispatchEvent(new window.Event('error', { cancelable: true }));
    });
  await display('/a.jpg', true);
  assert.ok(ref.current);
  await fail();
  assert.equal(ref.current.getAttribute('src'), '/a.jpg');
  await display('/a.jpg');
  await fail();
  assert.equal(ref.current.getAttribute('src'), '/fallback.jpg');
  assert.equal(ref.current.hasAttribute('srcset'), false);
  await fail();
  assert.equal(ref.current.getAttribute('src'), '/fallback.jpg');
  await display('/b.jpg');
  assert.equal(ref.current.getAttribute('src'), '/b.jpg');
  assert.equal(ref.current.getAttribute('srcset'), '/hd.jpg 2x');
  assert.equal(host.querySelector('button'), null);
});

test('image previews only mount the large image while open, including the active fallback', async () => {
  await render(
    <Image src="/main.jpg" alt="Cover" preview fallback="/fallback.jpg" data-ui-motion="none" />,
  );
  const dialog = host.querySelector('dialog');
  const trigger = host.querySelector('button');
  const thumb = host.querySelector('img');
  assert.ok(dialog && trigger && thumb);
  dialog.showModal = () => {
    dialog.open = true;
  };
  dialog.close = () => {
    dialog.open = false;
  };
  assert.equal(dialog.dataset.uiMotion, 'none');
  assert.equal(trigger.getAttribute('aria-label'), '预览Cover');
  assert.equal(trigger.getAttribute('aria-controls'), dialog.id);
  assert.equal(dialog.querySelector('img'), null);
  await act(async () => {
    thumb.dispatchEvent(new window.Event('error'));
  });
  await act(async () => trigger.click());
  assert.equal(dialog.open, true);
  assert.equal(dialog.querySelector('img')?.getAttribute('src'), '/fallback.jpg');
  await act(async () => {
    dialog.dispatchEvent(new window.Event('cancel', { cancelable: true }));
  });
  assert.equal(dialog.open, false);
  assert.equal(dialog.querySelector('img'), null);
  await act(async () => trigger.click());
  await click('关闭预览');
  assert.equal(dialog.open, false);
});

test('popconfirm checks cancellation before closing and restores focus on confirmation and Escape', async () => {
  const log: (string | boolean)[] = [];
  let block = true;
  await render(
    <Popconfirm
      title="Archive?"
      trigger="Open"
      description="This can be undone."
      onOpenChange={(next) => log.push(next)}
      onConfirm={(event) => {
        log.push('confirm');
        if (block) event.preventDefault();
      }}
      onCancel={() => log.push('cancel')}
    />,
  );
  await click('Open');
  const panel = document.querySelector<HTMLElement>('[role=dialog]');
  assert.ok(panel && !host.contains(panel));
  assert.equal(document.activeElement, panel);
  assert.equal(panel.dataset.uiMotion, 'panel-enter');
  assert.equal(panel.getAttribute('aria-labelledby'), panel.querySelector('h2')?.id);
  assert.equal(
    document.getElementById(panel.getAttribute('aria-describedby') ?? '')?.textContent,
    'This can be undone.',
  );
  await click('确认');
  assert.equal(panel.hidden, false);
  block = false;
  await click('确认');
  assert.equal(panel.hidden, true);
  assert.equal(document.activeElement, button('Open'));
  await click('Open');
  await click('取消');
  await click('Open');
  await act(async () => {
    panel.dispatchEvent(
      new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
  });
  assert.equal(document.activeElement, button('Open'));
  assert.deepEqual(log, [true, 'confirm', 'confirm', false, true, 'cancel', false, true, false]);
  await render(null);
  assert.equal(panel.isConnected, false);
});

test('controlled popconfirm can reject closure and relocate to another portal container', async () => {
  const log: boolean[] = [];
  const a = document.createElement('div');
  const b = document.createElement('div');
  host.after(a, b);
  const show = (container: Element | null, disabled = false) =>
    render(
      <BareConfirm
        title="Archive?"
        trigger="Open"
        open
        onOpenChange={(next) => log.push(next)}
        container={container}
        confirmDisabled={disabled}
        onConfirm={() => log.push(true)}
      />,
    );
  try {
    await show(null);
    assert.equal(document.querySelector('[role=dialog]'), null);
    await show(a, true);
    assert.ok(button('确认').disabled);
    await click('确认');
    assert.deepEqual(log, []);
    await show(b);
    assert.equal(a.childElementCount, 0);
    await click('确认');
    assert.deepEqual(log, [true, false]);
    assert.equal(b.querySelector<HTMLElement>('[role=dialog]')?.hidden, false);
    assert.equal(b.querySelector('[data-ui-motion]'), null);
  } finally {
    await render(null);
    a.remove();
    b.remove();
  }
});

test('code block copies literal code, handles rejection and ignores late writes after replacing content', async () => {
  const navigator = window.navigator;
  const previous = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  const log: string[] = [];
  let release = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: {
      async writeText(text: string) {
        log.push(text);
        if (text === 'wait') await pending;
        if (text === 'deny') throw new Error('denied');
      },
    },
  });
  try {
    await render(<CodeBlock language="tsx" code="wait" />);
    await click('复制');
    assert.equal(button('复制').getAttribute('aria-disabled'), 'true');
    await click('复制');
    await render(<CodeBlock code="<b>plain</b>" />);
    await act(async () => release());
    assert.ok(button('复制'));
    assert.equal(host.querySelector('pre code')?.textContent, '<b>plain</b>');
    assert.equal(host.querySelector('b'), null);
    await click('复制');
    assert.ok(button('已复制'));
    await render(<CodeBlock code="deny" />);
    await click('复制');
    assert.ok(button('复制失败，请手动复制'));
    assert.deepEqual(log, ['wait', '<b>plain</b>', 'deny']);
    await render(<CodeBlock code="plain" copyable={false} />);
    assert.equal(host.querySelector('button'), null);
  } finally {
    if (previous) Object.defineProperty(navigator, 'clipboard', previous);
    else Reflect.deleteProperty(navigator, 'clipboard');
  }
});

test('SSR and hydration preserve display nodes, references and native actions', async () => {
  const server = Bun.spawnSync([
    process.execPath,
    `${import.meta.dir}/fixtures/ssr-display-kit.tsx`,
  ]);
  assert.equal(server.exitCode, 0, server.stderr.toString());
  assert.equal(server.stderr.toString(), '');
  host.innerHTML = server.stdout.toString();
  const trigger = button('归档');
  const pattern = host.querySelector('pattern');
  const image = host.querySelector('img');
  assert.equal(document.querySelector('[role=dialog]'), null);
  const errors: unknown[] = [];
  const warnings = spyOn(console, 'error');
  try {
    await act(async () => {
      root = hydrateRoot(host, <ServerDisplayKit />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(warnings.mock.calls.length, 0);
    assert.equal(button('归档'), trigger);
    assert.equal(host.querySelector('pattern'), pattern);
    assert.equal(host.querySelector('img'), image);
    assert.equal(document.querySelector<HTMLElement>('[role=dialog]')?.hidden, false);
    await click('取消');
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
  } finally {
    warnings.mockRestore();
  }
});
