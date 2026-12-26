import './dom';
import { afterEach, beforeEach, test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  type TabItem,
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTrigger,
  useTabs,
} from '@kingne/ui-engine-react';
import { act, createRef, type ReactNode, type Ref, StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { TabsExamples } from '../apps/playground/src/TabsExamples';
import { AnimatedTabsIndicator } from '../registry/ui/animated-tabs-indicator';

const a = { value: 'a', label: 'Alpha', content: <input aria-label="Draft" /> };
const b = { value: 'b', label: 'Beta', content: 'Two', disabled: true };
const c = { value: 'c', label: 'Gamma', content: 'Three' };
const items = [a, b, c] as const;
let el: HTMLDivElement;
let root: Root;

beforeEach(() => {
  el = document.createElement('div');
  document.body.append(el);
  root = createRoot(el);
});

afterEach(async () => {
  await act(async () => root.unmount());
  el.remove();
});

async function render(node: ReactNode) {
  await act(async () => root.render(<StrictMode>{node}</StrictMode>));
}

function tab(label: string) {
  const button = [...el.querySelectorAll<HTMLButtonElement>('[role="tab"]')].find(
    (item) => item.textContent === label,
  );
  assert.ok(button);
  return button;
}

async function press(key: string) {
  const event = new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  await act(async () => {
    document.activeElement?.dispatchEvent(event);
  });
  return event.defaultPrevented;
}

function IndicatorGroup({
  value,
  vertical = false,
  entries = items,
  animatedRef,
}: {
  value: string;
  vertical?: boolean;
  entries?: readonly TabItem[];
  animatedRef?: Ref<HTMLSpanElement>;
}) {
  const tabs = useTabs({
    items: entries,
    value,
    onValueChange() {},
    orientation: vertical ? 'vertical' : 'horizontal',
  });
  return (
    <TabsList tabs={tabs} aria-label="Indicator" style={{ position: 'relative' }}>
      {animatedRef ? (
        <AnimatedTabsIndicator ref={animatedRef} tabs={tabs} className="custom" />
      ) : (
        <TabsIndicator tabs={tabs} />
      )}
      {entries.map((item) => (
        <TabsTrigger key={item.value} tabs={tabs} value={item.value}>
          {item.label}
        </TabsTrigger>
      ))}
    </TabsList>
  );
}

function indicatorGeometry(node: HTMLElement) {
  return [
    node.style.getPropertyValue('--tabs-indicator-offset'),
    node.style.getPropertyValue('--tabs-indicator-size'),
  ];
}

test('indicator follows the committed value in both axes and hides for an invalid selection', async () => {
  const html = renderToString(<IndicatorGroup value="a" />);
  assert.match(html, /<span[^>]*\shidden=""/);
  await render(<IndicatorGroup value="a" />);
  const line = el.querySelector('span');
  assert.ok(line);
  assert.equal(line.getAttribute('aria-hidden'), 'true');
  assert.equal(line.tabIndex, -1);
  Object.defineProperties(tab('Alpha'), {
    offsetLeft: { value: 4 },
    offsetWidth: { value: 52 },
  });
  Object.defineProperties(tab('Gamma'), {
    offsetLeft: { value: 120 },
    offsetWidth: { value: 85 },
    offsetTop: { value: 84 },
    offsetHeight: { value: 36 },
  });
  await render(<IndicatorGroup value="a" />);
  assert.equal(line.hidden, false);
  assert.deepEqual(indicatorGeometry(line), ['4px', '52px']);
  await act(async () => tab('Alpha').focus());
  await press('ArrowRight');
  assert.equal(document.activeElement, tab('Gamma'));
  assert.deepEqual(indicatorGeometry(line), ['4px', '52px']);
  await render(<IndicatorGroup value="c" />);
  assert.deepEqual(indicatorGeometry(line), ['120px', '85px']);
  await render(<IndicatorGroup value="c" vertical />);
  assert.equal(line.dataset.orientation, 'vertical');
  assert.deepEqual(indicatorGeometry(line), ['84px', '36px']);
  await render(<IndicatorGroup value="b" />);
  assert.equal(line.hidden, true);
});

test('indicator fallback handles window resize once and stops measuring after unmount', async () => {
  await render(<IndicatorGroup value="a" />);
  const line = el.querySelector('span');
  assert.ok(line);
  let reads = 0;
  Object.defineProperties(tab('Alpha'), {
    offsetLeft: { value: 8 },
    offsetWidth: {
      get() {
        reads++;
        return 64;
      },
    },
  });
  await act(async () => {
    window.dispatchEvent(new window.Event('resize'));
  });
  assert.equal(reads, 1);
  assert.deepEqual(indicatorGeometry(line), ['8px', '64px']);
  await render(null);
  window.dispatchEvent(new window.Event('resize'));
  assert.equal(reads, 1);
});

async function withResizeObserver(
  run: (
    observers: Map<() => void, Set<Element>>,
    counts: { created: number; observed: number },
  ) => Promise<void>,
) {
  const original = Object.getOwnPropertyDescriptor(window, 'ResizeObserver');
  const observers = new Map<() => void, Set<Element>>();
  const counts = { created: 0, observed: 0 };
  class ResizeObserverStub {
    targets = new Set<Element>();
    constructor(private notify: () => void) {
      counts.created++;
    }
    observe(node: Element) {
      counts.observed++;
      this.targets.add(node);
      observers.set(this.notify, this.targets);
    }
    unobserve(node: Element) {
      this.targets.delete(node);
    }
    disconnect() {
      this.targets.clear();
      observers.delete(this.notify);
    }
  }
  Object.defineProperty(window, 'ResizeObserver', {
    configurable: true,
    value: ResizeObserverStub,
  });
  try {
    await run(observers, counts);
  } finally {
    if (original) Object.defineProperty(window, 'ResizeObserver', original);
    else Reflect.deleteProperty(window, 'ResizeObserver');
  }
}

test('optional indicator observes list and sibling sizes, then disconnects without losing selection', async () => {
  await withResizeObserver(async (observers, counts) => {
    await render(<TabsExamples />);
    const list = tab('选中').parentElement;
    const line = list?.querySelector('span');
    const toggle = el.querySelector<HTMLInputElement>('#indicator-visible');
    assert.ok(list && line && toggle);
    assert.equal(observers.size, 1);
    const mounted = { ...counts };
    const target = tab('键盘导航');
    let width = 80;
    let measurements = 0;
    Object.defineProperties(target, {
      offsetLeft: {
        get: () => {
          measurements++;
          return width + 8;
        },
      },
      offsetWidth: { get: () => width },
    });
    await act(async () => target.click());
    await act(async () => target.focus());
    await press('ArrowRight');
    await render(<TabsExamples />);
    assert.equal(document.activeElement, tab('自适应尺寸'));
    assert.deepEqual(indicatorGeometry(line), ['88px', '80px']);
    assert.equal(measurements, 1);
    assert.deepEqual(counts, mounted);
    assert.equal(observers.size, 1);
    for (const [notify, targets] of observers) {
      assert.ok(targets.has(list) && targets.has(target) && targets.has(tab('选中')));
      width = 110;
      notify();
    }
    assert.deepEqual(indicatorGeometry(line), ['118px', '110px']);
    assert.equal(measurements, 2);
    await act(async () => {
      list.style.gap = '12px';
    });
    assert.equal(measurements, 3);
    assert.deepEqual(counts, mounted);
    await act(async () => toggle.click());
    assert.equal(observers.size, 0);
    assert.equal(line.isConnected, false);
    await act(async () => toggle.click());
    assert.equal(target.getAttribute('aria-selected'), 'true');
    const restored = list.querySelector('span');
    assert.ok(restored);
    assert.deepEqual(indicatorGeometry(restored), ['118px', '110px']);
    await render(null);
    assert.equal(observers.size, 0);
  });
});

test('playground switches motion without resetting selection or duplicating JS playback', async () => {
  const prototype = window.HTMLSpanElement.prototype;
  const original = Object.getOwnPropertyDescriptor(prototype, 'animate');
  let starts = 0;
  let cancels = 0;
  Object.defineProperty(prototype, 'animate', {
    configurable: true,
    value() {
      starts++;
      return { cancel: () => cancels++ };
    },
  });
  try {
    await render(<TabsExamples />);
    const first = tab('选中');
    const second = tab('键盘导航');
    const line = () => first.parentElement?.querySelector('span');
    const choose = async (mode: string) => {
      const radio = el.querySelector<HTMLInputElement>(
        `input[name="indicator-motion"][value="${mode}"]`,
      );
      assert.ok(radio);
      await act(async () => radio.click());
      assert.equal(line()?.dataset.uiMotion, mode);
    };
    Object.defineProperties(first, { offsetLeft: { value: 4 }, offsetWidth: { value: 52 } });
    Object.defineProperties(second, { offsetLeft: { value: 60 }, offsetWidth: { value: 80 } });
    assert.equal(line()?.dataset.uiMotion, 'indicator');
    await act(async () => second.click());
    await choose('js');
    assert.equal(second.getAttribute('aria-selected'), 'true');
    await act(async () => second.focus());
    await press('ArrowLeft');
    assert.equal(document.activeElement, first);
    assert.equal(starts, 0);
    await act(async () => first.click());
    assert.equal(first.getAttribute('aria-selected'), 'true');
    assert.equal(starts, 1);
    await choose('none');
    assert.equal(cancels, 1);
    await act(async () => second.click());
    assert.equal(starts, 1);
    await choose('js');
    await act(async () => first.click());
    assert.equal(starts, 2);
    await render(null);
    assert.equal(cancels, 2);
  } finally {
    if (original) Object.defineProperty(prototype, 'animate', original);
    else Reflect.deleteProperty(prototype, 'animate');
  }
});

test('animated indicator forwards the live span across axis changes without WAAPI', async () => {
  const ref = createRef<HTMLSpanElement>();
  await render(<IndicatorGroup value="a" animatedRef={ref} />);
  const horizontal = ref.current;
  assert.ok(horizontal);
  assert.ok(horizontal.classList.contains('custom'));
  assert.equal(horizontal.dataset.uiMotion, 'js');
  Object.defineProperties(tab('Alpha'), { offsetTop: { value: 6 }, offsetHeight: { value: 42 } });
  await render(<IndicatorGroup value="a" animatedRef={ref} vertical />);
  assert.equal(horizontal.isConnected, false);
  const vertical = ref.current;
  assert.ok(vertical?.isConnected);
  assert.equal(vertical.dataset.orientation, 'vertical');
  assert.deepEqual(indicatorGeometry(vertical), ['6px', '42px']);
  await render(null);
  assert.equal(ref.current, null);
});

test('indicator tracks reordered, removed and replaced triggers without recreating its observer', async () => {
  await withResizeObserver(async (observers, counts) => {
    await render(<IndicatorGroup value="c" />);
    const line = el.querySelector('span');
    const selected = tab('Gamma');
    const removed = tab('Alpha');
    const initial = { ...counts };
    assert.ok(line);
    Object.defineProperties(selected, {
      offsetLeft: { get: () => (selected.previousElementSibling === line ? 4 : 120) },
      offsetWidth: { value: 85 },
      offsetTop: { value: 16 },
      offsetHeight: { value: 42 },
    });
    await render(<IndicatorGroup value="c" entries={[c, b, a]} />);
    assert.deepEqual(indicatorGeometry(line), ['4px', '85px']);
    await render(<IndicatorGroup value="c" entries={[a, b, c]} />);
    assert.deepEqual(indicatorGeometry(line), ['120px', '85px']);
    await render(<IndicatorGroup value="c" vertical />);
    assert.deepEqual(indicatorGeometry(line), ['16px', '42px']);
    assert.deepEqual(counts, initial);
    await render(<IndicatorGroup value="c" entries={[b, c]} />);
    const [targets] = observers.values();
    assert.ok(targets && !targets.has(removed));
    await render(<IndicatorGroup value="c" />);
    assert.ok(targets.has(tab('Alpha')));
    assert.equal(counts.created, initial.created);
    assert.equal(counts.observed, initial.observed + 1);
  });
});

test('registry parts share default styles and let the toolbar restore the editor', async () => {
  await render(<TabsExamples />);
  const editor = tab('编辑');
  const draft = el.querySelector('textarea');
  const reset = [...el.querySelectorAll('button')].find((node) => node.textContent === '恢复示例');
  assert.ok(draft && reset);
  const sample = draft.value;
  assert.equal(editor.className, tab('资料').className);
  assert.equal(
    editor.closest('[role="tablist"]')?.className,
    tab('资料').closest('[role="tablist"]')?.className,
  );
  await act(async () => editor.focus());
  await press('ArrowRight');
  const preview = document.getElementById(tab('预览').getAttribute('aria-controls') ?? '');
  assert.ok(preview);
  assert.equal(preview.hidden, false);
  assert.equal(preview.textContent, sample);
  assert.equal(document.activeElement, tab('预览'));
  await act(async () => reset.click());
  assert.equal(preview.hidden, true);
  assert.equal(editor.getAttribute('aria-selected'), 'true');
});

test('native palette buttons move focus and selection independently of both styled groups', async () => {
  await render(<TabsExamples />);
  await act(async () => tab('预览').click());
  await act(async () => tab('靛蓝').focus());
  assert.equal(await press('ArrowLeft'), true);
  assert.equal(document.activeElement, tab('琥珀'));
  assert.equal(tab('琥珀').getAttribute('aria-selected'), 'true');
  await act(async () => tab('松绿').click());
  const panel = document.getElementById(tab('松绿').getAttribute('aria-controls') ?? '');
  assert.ok(panel && !panel.hidden);
  assert.equal(panel.getAttribute('aria-labelledby'), tab('松绿').id);
  assert.equal(panel.querySelectorAll('code').length, 5);
  assert.equal(tab('资料').getAttribute('aria-selected'), 'true');
  assert.equal(tab('预览').getAttribute('aria-selected'), 'true');
});

function Settings({
  list,
  trigger,
  panel,
}: {
  list: React.Ref<HTMLDivElement>;
  trigger: React.Ref<HTMLButtonElement>;
  panel: React.Ref<HTMLDivElement>;
}) {
  const tabs = useTabs({ items, activationMode: 'manual' });
  return (
    <>
      <header>
        <TabsList tabs={tabs} aria-label="Settings" ref={list}>
          <TabsTrigger tabs={tabs} value="a">
            Alpha
          </TabsTrigger>
          <TabsTrigger tabs={tabs} value="b">
            Beta
          </TabsTrigger>
          <TabsTrigger tabs={tabs} value="c" ref={trigger}>
            Gamma
          </TabsTrigger>
        </TabsList>
        <button type="button" onClick={() => tabs.select('a')}>
          Reset
        </button>
      </header>
      <main>
        <TabsPanel tabs={tabs} value="a">
          One
        </TabsPanel>
        <TabsPanel tabs={tabs} value="b">
          Two
        </TabsPanel>
        <TabsPanel tabs={tabs} value="c" ref={panel}>
          Three
        </TabsPanel>
      </main>
    </>
  );
}

test('explicit tabs connect a toolbar and separate panels without a root component', async () => {
  const list = createRef<HTMLDivElement>();
  const trigger = createRef<HTMLButtonElement>();
  const panel = createRef<HTMLDivElement>();
  await render(<Settings list={list} trigger={trigger} panel={panel} />);
  assert.equal(list.current?.getAttribute('aria-label'), 'Settings');
  assert.equal(trigger.current, tab('Gamma'));
  assert.equal(trigger.current?.getAttribute('aria-controls'), panel.current?.id);
  assert.equal(panel.current?.getAttribute('aria-labelledby'), trigger.current?.id);
  assert.ok(tab('Beta').disabled);
  await act(async () => tab('Alpha').focus());
  await press('ArrowRight');
  assert.equal(document.activeElement, trigger.current);
  assert.equal(trigger.current?.tabIndex, 0);
  assert.equal(panel.current?.hidden, true);
  await act(async () => trigger.current?.click());
  assert.equal(panel.current?.hidden, false);
  const reset = el.querySelector<HTMLButtonElement>('header > button');
  assert.ok(reset);
  await act(async () => {
    reset.focus();
    reset.click();
  });
  assert.equal(tab('Alpha').tabIndex, 0);
  assert.equal(panel.current?.hidden, true);
  assert.equal(document.activeElement, reset);
});

function Group({ name, blocked }: { name: string; blocked: boolean }) {
  const cancel = (event: { preventDefault(): void }) => event.preventDefault();
  const tabs = useTabs({ items: [a, c] });
  return (
    <TabsList tabs={tabs} aria-label={name}>
      <TabsTrigger tabs={tabs} value="a" onKeyDown={blocked ? cancel : undefined}>
        {name} A
      </TabsTrigger>
      <TabsTrigger tabs={tabs} value="c" onClick={blocked ? cancel : undefined}>
        {name} C
      </TabsTrigger>
    </TabsList>
  );
}

test('trigger handlers can cancel navigation and clicks without affecting another instance', async () => {
  await render(
    <>
      <Group name="First" blocked />
      <Group name="Second" blocked={false} />
    </>,
  );
  await act(async () => tab('First A').focus());
  await press('ArrowRight');
  assert.equal(document.activeElement, tab('First A'));
  await act(async () => tab('First C').click());
  await act(async () => tab('Second A').focus());
  await press('ArrowRight');
  assert.equal(document.activeElement, tab('Second C'));
  assert.equal(tab('Second C').getAttribute('aria-selected'), 'true');
  assert.equal(tab('First A').getAttribute('aria-selected'), 'true');
});

function Native() {
  const tabs = useTabs({ items });
  const list = { ...tabs.listAttributes, 'aria-label': 'DIY' };
  return (
    <>
      <div {...list}>
        {items.map((item) => (
          <button
            key={item.value}
            {...tabs.getTabAttributes(item, 'c')}
            onClick={() => tabs.select(item.value)}
            onKeyDown={(event) => {
              const next = tabs.targetForKey(item.value, event.key);
              if (next !== undefined) tabs.select(next);
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <section {...tabs.getPanelAttributes('a')}>One</section>
      <section {...tabs.getPanelAttributes('b')}>Two</section>
      <section {...tabs.getPanelAttributes('c')}>Three</section>
    </>
  );
}

test('useTabs alone supports native markup, explicit events and a custom tab stop', async () => {
  await render(<Native />);
  assert.equal(tab('Gamma').tabIndex, 0);
  assert.equal(tab('Alpha').tabIndex, -1);
  await act(async () => tab('Alpha').focus());
  assert.equal(await press('ArrowRight'), false);
  assert.equal(document.activeElement, tab('Alpha'));
  assert.equal(el.querySelector('section:not([hidden])')?.textContent, 'Three');
  await act(async () => tab('Alpha').click());
  assert.equal(el.querySelector('section:not([hidden])')?.textContent, 'One');
});

test('tabs connect named lists, buttons and persistent panels and never submit the form', async () => {
  const ref = createRef<HTMLDivElement>();
  const view = (initial: string) => (
    <form onSubmit={() => assert.fail('submitted')}>
      <h2 id="name">Settings</h2>
      <Tabs ref={ref} aria-labelledby="name" items={items} defaultValue={initial} />
    </form>
  );
  await render(view('a'));
  const list = ref.current?.querySelector('[role="tablist"]');
  assert.equal(list?.getAttribute('aria-labelledby'), 'name');
  assert.equal(list?.getAttribute('aria-orientation'), 'horizontal');
  const first = tab('Alpha');
  const last = tab('Gamma');
  assert.equal(first.type, 'button');
  assert.equal(first.tabIndex, 0);
  assert.equal(last.tabIndex, -1);
  assert.ok(tab('Beta').disabled);
  const panel = document.getElementById(first.getAttribute('aria-controls') ?? '');
  assert.ok(panel);
  assert.equal(panel.getAttribute('aria-labelledby'), first.id);
  assert.equal(panel.hidden, false);
  const input = panel.querySelector('input');
  assert.ok(input);
  input.value = 'draft';
  await act(async () => last.click());
  await render(view('a'));
  assert.equal(last.getAttribute('aria-selected'), 'true');
  assert.equal(panel.hidden, true);
  assert.equal(el.querySelector('[role="tabpanel"]:not([hidden])')?.textContent, 'Three');
  await act(async () => first.click());
  assert.equal(panel.querySelector('input')?.value, 'draft');
});

test('horizontal automatic navigation skips disabled items, wraps and respects direction', async () => {
  const changes: string[] = [];
  const view = (dir: 'ltr' | 'rtl') => (
    <Tabs aria-label="Demo" items={items} dir={dir} onValueChange={(v) => changes.push(v)} />
  );
  await render(view('ltr'));
  await act(async () => tab('Alpha').focus());
  assert.equal(await press('ArrowUp'), false);
  assert.equal(await press('ArrowRight'), true);
  assert.equal(document.activeElement, tab('Gamma'));
  assert.equal(tab('Gamma').getAttribute('aria-selected'), 'true');
  await press('ArrowRight');
  assert.equal(document.activeElement, tab('Alpha'));
  await press('End');
  await press('End');
  await press('Home');
  assert.deepEqual(changes, ['c', 'a', 'c', 'a']);
  const middle = { ...b, disabled: false };
  await render(<Tabs aria-label="Demo" items={[a, middle, c]} dir="rtl" />);
  await press('ArrowLeft');
  assert.equal(document.activeElement, tab('Beta'));
  await press('ArrowRight');
  assert.equal(document.activeElement, tab('Alpha'));
});

test('vertical manual navigation moves only the tab stop until a native click', async () => {
  const changes: string[] = [];
  await render(
    <Tabs
      aria-label="Demo"
      items={items}
      orientation="vertical"
      activationMode="manual"
      onValueChange={(v) => changes.push(v)}
    />,
  );
  assert.equal(el.querySelector('[role="tablist"]')?.getAttribute('aria-orientation'), 'vertical');
  await act(async () => tab('Alpha').focus());
  assert.equal(await press('ArrowLeft'), false);
  await press('ArrowUp');
  assert.equal(document.activeElement, tab('Gamma'));
  assert.equal(tab('Gamma').tabIndex, 0);
  assert.equal(tab('Alpha').getAttribute('aria-selected'), 'true');
  assert.deepEqual(changes, []);
  await act(async () => tab('Gamma').blur());
  assert.equal(tab('Alpha').tabIndex, 0);
  await act(async () => tab('Gamma').click());
  assert.deepEqual(changes, ['c']);
});

test('controlled tabs keep the committed selection when a request is refused', async () => {
  const changes: string[] = [];
  const view = (value: string) => (
    <Tabs items={items} aria-label="Demo" value={value} onValueChange={(v) => changes.push(v)} />
  );
  await render(view('a'));
  await act(async () => tab('Gamma').click());
  assert.equal(tab('Alpha').getAttribute('aria-selected'), 'true');
  await render(view('c'));
  await act(async () => tab('Gamma').click());
  assert.deepEqual(changes, ['c']);
  assert.equal(tab('Gamma').getAttribute('aria-selected'), 'true');
  await render(view('missing'));
  assert.equal(el.querySelector('[aria-selected="true"]'), null);
  assert.equal(tab('Alpha').tabIndex, 0);
});

test('removing a focused tab restores focus and selection, reordering preserves identity', async () => {
  const view = (list: readonly TabItem[]) => (
    <Tabs items={list} aria-label="Demo" defaultValue="c" />
  );
  await render(view([a, c]));
  const last = tab('Gamma');
  await act(async () => last.focus());
  await render(view([c, a]));
  assert.equal(tab('Gamma'), last);
  assert.equal(last.getAttribute('aria-selected'), 'true');
  await render(view([b, a]));
  assert.equal(document.activeElement, tab('Alpha'));
  await render(view([b, a, c]));
  assert.equal(tab('Alpha').getAttribute('aria-selected'), 'true');
  await render(view([b]));
  assert.equal(el.querySelector('[role="tab"][tabindex="0"]'), null);
  assert.equal(el.querySelector('[role="tabpanel"]:not([hidden])'), null);
  await render(view([]));
  assert.equal(el.querySelector('[role="tab"]'), null);
  await render(view([b, c]));
  assert.equal(tab('Gamma').getAttribute('aria-selected'), 'true');
});

test('capture handlers can cancel both pointer and keyboard requests', async () => {
  await render(
    <Tabs
      aria-label="Demo"
      items={items}
      onClickCapture={(e) => e.preventDefault()}
      onKeyDownCapture={(e) => e.preventDefault()}
      onValueChange={() => assert.fail()}
    />,
  );
  await act(async () => tab('Alpha').focus());
  await press('ArrowRight');
  await act(async () => tab('Gamma').click());
  assert.equal(document.activeElement, tab('Alpha'));
  assert.equal(tab('Alpha').getAttribute('aria-selected'), 'true');
});

function Custom({ record }: { record: (value: string) => void }) {
  const { value, select } = useTabs({ items, onValueChange: record });
  return (
    <button
      type="button"
      onClick={() => {
        select('missing');
        select('b');
        select('c');
        select('c');
        select('a');
      }}
    >
      {value}
    </button>
  );
}

test('hook actions skip disabled, unknown and equal values before React renders', async () => {
  const changes: string[] = [];
  await render(<Custom record={(v) => changes.push(v)} />);
  const button = el.querySelector('button');
  assert.ok(button);
  await act(async () => button.click());
  assert.deepEqual(changes, ['c', 'a']);
  assert.equal(button.textContent, 'a');
});

test('SSR produces distinct IDs and supports empty and non-ASCII values', () => {
  const group = [
    { ...a, value: '' },
    { ...c, value: '页 签' },
  ];
  el.innerHTML = renderToString(
    <>
      <Tabs items={group} aria-label="One" />
      <Tabs items={group} aria-label="Two" defaultValue="页 签" />
    </>,
  );
  const ids = [...el.querySelectorAll('[id]')].map((node) => node.id);
  assert.equal(new Set(ids).size, 8);
  assert.equal(el.querySelectorAll('[aria-selected="true"]').length, 2);
  for (const button of el.querySelectorAll('[role="tab"]')) {
    const panel = document.getElementById(button.getAttribute('aria-controls') ?? '');
    assert.equal(panel?.getAttribute('aria-labelledby'), button.id);
  }
});

test('duplicate values and switching control modes fail explicitly', async () => {
  assert.throws(() => renderToString(<Tabs items={[a, a]} aria-label="Demo" />), /Duplicate tab/);
  await render(<Tabs items={items} aria-label="Demo" />);
  await assert.rejects(
    render(<Tabs items={items} aria-label="Demo" value="a" onValueChange={() => {}} />),
    /cannot switch/,
  );
});
