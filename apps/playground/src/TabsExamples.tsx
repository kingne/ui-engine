import { useTabs } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { AnimatedTabsIndicator } from '../../../registry/ui/animated-tabs-indicator';
import { Switch } from '../../../registry/ui/switch';
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTrigger } from '../../../registry/ui/tabs';

const items = [
  {
    value: 'profile',
    label: '资料',
    content: (
      <div className="text-sm">
        <label className="font-medium" htmlFor="tabs-name">
          显示名称
        </label>
        <input
          id="tabs-name"
          aria-describedby="tabs-name-hint"
          className="mt-2 block h-10 w-full max-w-xs rounded-lg border border-border px-3 font-normal"
          defaultValue="UI Engine"
        />
        <p id="tabs-name-hint" className="mt-2 text-muted-foreground">
          切换标签后，已输入的内容会保留。
        </p>
      </div>
    ),
  },
  {
    value: 'alerts',
    label: '通知',
    content: (
      <label htmlFor="tabs-alerts" className="flex items-center gap-3 text-sm">
        <Switch id="tabs-alerts" defaultChecked />
        接收新消息提醒
      </label>
    ),
  },
  { value: 'billing', label: '账单', disabled: true, content: null },
  {
    value: 'privacy',
    label: '隐私',
    content: (
      <label htmlFor="tabs-privacy" className="flex items-center gap-3 text-sm">
        <Switch id="tabs-privacy" />
        公开个人资料
      </label>
    ),
  },
];

const editorModes = [
  { value: 'edit', label: '编辑' },
  { value: 'preview', label: '预览' },
];
const sample = '在这里写下一段文字，切换到预览查看效果。';

function ComposedTabs() {
  const tabs = useTabs({ items: editorModes });
  const [draft, setDraft] = useState(sample);
  return (
    <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="composed-tabs">
      <h3 id="composed-tabs" className="font-semibold">
        自由组合
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">工具栏和内容面板共享同一个 tabs 实例。</p>
      <div className="my-4 flex flex-wrap items-center justify-between gap-2">
        <TabsList tabs={tabs} aria-label="草稿模式">
          {editorModes.map(({ value, label }) => (
            <TabsTrigger key={value} tabs={tabs} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <button
          type="button"
          className="text-action"
          onClick={() => {
            setDraft(sample);
            tabs.select('edit');
          }}
        >
          恢复示例
        </button>
      </div>
      <TabsPanel tabs={tabs} value="edit">
        <textarea
          aria-label="草稿内容"
          className="block h-24 w-full resize-y rounded-lg border border-border p-3 text-sm leading-6"
          value={draft}
          onChange={(event) => setDraft(event.currentTarget.value)}
        />
      </TabsPanel>
      <TabsPanel tabs={tabs} value="preview" className="min-h-24 bg-muted p-3">
        <p className="text-sm leading-6 whitespace-pre-wrap wrap-anywhere">{draft || '暂无内容'}</p>
      </TabsPanel>
    </section>
  );
}

const indicatorItems = [
  { value: 'select', label: '选中', detail: '切换标签，观察指示线如何移动并匹配按钮的宽度。' },
  {
    value: 'keys',
    label: '键盘导航',
    detail: '用方向键移动焦点，按 Enter 或空格确认后，指示线才会移动。',
  },
  {
    value: 'resize',
    label: '自适应尺寸',
    detail: '调整窗口宽度或切换排列方向，指示线会重新对齐。',
  },
];

const motionModes = [
  { value: 'indicator', label: 'CSS 动画' },
  { value: 'js', label: 'JS 动画' },
  { value: 'none', label: '无动画' },
] as const;

function IndicatorExample() {
  const [vertical, setVertical] = useState(false);
  const [visible, setVisible] = useState(true);
  const [motion, setMotion] = useState<(typeof motionModes)[number]['value']>('indicator');
  const tabs = useTabs({
    items: indicatorItems,
    orientation: vertical ? 'vertical' : 'horizontal',
    activationMode: 'manual',
  });
  return (
    <section className="panel mt-5 p-4 sm:p-6" aria-labelledby="indicator-title">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 id="indicator-title" className="font-semibold">
          滑动指示器
        </h3>
        <div className="flex flex-wrap gap-4 text-sm">
          <label htmlFor="indicator-visible" className="flex items-center gap-2">
            <Switch id="indicator-visible" checked={visible} onCheckedChange={setVisible} />
            显示指示器
          </label>
          <label htmlFor="indicator-vertical" className="flex items-center gap-2">
            <Switch id="indicator-vertical" checked={vertical} onCheckedChange={setVertical} />
            纵向布局
          </label>
        </div>
      </div>
      <fieldset className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-sm" disabled={!visible}>
        <legend className="sr-only">指示器动画</legend>
        {motionModes.map(({ value, label }) => (
          <label key={value} className="flex items-center gap-1.5 has-disabled:opacity-50">
            <input
              type="radio"
              name="indicator-motion"
              className="accent-primary"
              value={value}
              checked={motion === value}
              onChange={() => setMotion(value)}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <div className={vertical ? 'flex items-center gap-4' : 'flex flex-col gap-4'}>
        <TabsList
          tabs={tabs}
          aria-label="指示器示例"
          className={vertical ? 'relative' : 'relative w-full'}
        >
          {indicatorItems.map(({ value, label }) => (
            <TabsTrigger
              key={value}
              tabs={tabs}
              value={value}
              className="flex-auto"
              data-ui-motion={motion === 'none' ? 'none' : 'colors'}
            >
              {label}
            </TabsTrigger>
          ))}
          {visible &&
            (motion === 'js' ? (
              <AnimatedTabsIndicator tabs={tabs} />
            ) : (
              <TabsIndicator tabs={tabs} data-ui-motion={motion} />
            ))}
        </TabsList>
        {indicatorItems.map(({ value, detail }) => (
          <TabsPanel
            key={value}
            tabs={tabs}
            value={value}
            data-ui-motion={motion === 'none' ? 'none' : 'panel-enter'}
            className="text-sm leading-6 text-muted-foreground"
          >
            {detail}
          </TabsPanel>
        ))}
      </div>
    </section>
  );
}

const palettes = [
  {
    value: 'indigo',
    label: '靛蓝',
    colors: ['#E0E7FF', '#A5B4FC', '#6366F1', '#4338CA', '#312E81'],
  },
  { value: 'teal', label: '松绿', colors: ['#CCFBF1', '#5EEAD4', '#14B8A6', '#0F766E', '#134E4A'] },
  {
    value: 'amber',
    label: '琥珀',
    colors: ['#FEF3C7', '#FCD34D', '#F59E0B', '#B45309', '#78350F'],
  },
];

function NativeTabs() {
  const tabs = useTabs({ items: palettes });
  const list = { ...tabs.listAttributes, 'aria-label': '色板' };
  return (
    <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="native-tabs">
      <h3 id="native-tabs" className="font-semibold">
        纯 Hook DIY
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">
        用 useTabs 绑定原生按钮，按左右键切换色板。
      </p>
      <div {...list} className="my-4 flex gap-5 border-b border-border">
        {palettes.map((item) => (
          <button
            key={item.value}
            {...tabs.getTabAttributes(item)}
            ref={(node) => {
              if (node) return tabs.registerTrigger(item.value, node);
            }}
            className="flex h-11 cursor-pointer items-center gap-2 border-b-2 border-transparent
              px-1 text-sm text-muted-foreground hover:text-foreground
              aria-selected:border-primary aria-selected:font-medium aria-selected:text-primary"
            onClick={() => tabs.select(item.value)}
            onKeyDown={(event) => {
              if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
              const rtl = window.getComputedStyle(event.currentTarget).direction === 'rtl';
              const next = tabs.targetForKey(item.value, event.key, rtl);
              if (next === undefined) return;
              event.preventDefault();
              tabs.focusTrigger(next);
              tabs.select(next);
            }}
          >
            <span className="size-2.5 rounded-full" style={{ backgroundColor: item.colors[2] }} />
            {item.label}
          </button>
        ))}
      </div>
      {palettes.map((item) => (
        <section key={item.value} {...tabs.getPanelAttributes(item.value)}>
          <ul className="grid grid-cols-5 gap-1.5">
            {item.colors.map((color) => (
              <li key={color} className="text-center">
                <div className="mb-2 h-16 rounded-lg" style={{ backgroundColor: color }} />
                <code className="text-[10px] text-muted-foreground sm:text-xs">{color}</code>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}

export function TabsExamples() {
  const [vertical, setVertical] = useState(false);
  const [manual, setManual] = useState(false);
  const [alerts, setAlerts] = useState(true);
  return (
    <section aria-labelledby="tabs-title" className="mt-9">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="tabs-title" className="text-3xl font-semibold tracking-tight">
          Tabs
        </h2>
        <p className="text-sm text-muted-foreground">
          <kbd>{vertical ? '↑ ↓' : '← →'}</kbd> 移动
          <kbd className="ml-2">Home</kbd> / <kbd>End</kbd> 首尾
          {manual && (
            <>
              {' '}
              <kbd className="ml-2">Enter</kbd> 选中
            </>
          )}
        </p>
      </div>
      <div className="panel divide-y divide-border">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 text-sm sm:px-6">
          <label htmlFor="tab-vertical" className="flex items-center gap-2">
            <Switch id="tab-vertical" checked={vertical} onCheckedChange={setVertical} />
            纵向排列
          </label>
          <label htmlFor="tab-manual" className="flex items-center gap-2">
            <Switch id="tab-manual" checked={manual} onCheckedChange={setManual} />
            手动激活
          </label>
          <button
            className="text-action sm:ml-auto"
            type="button"
            onClick={() => setAlerts(!alerts)}
          >
            {alerts ? '移除通知标签' : '恢复通知标签'}
          </button>
        </div>
        <Tabs
          className="p-4 sm:p-6"
          aria-label="账户设置"
          items={alerts ? items : items.filter((item) => item.value !== 'alerts')}
          orientation={vertical ? 'vertical' : 'horizontal'}
          activationMode={manual ? 'manual' : 'automatic'}
        />
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <ComposedTabs />
        <NativeTabs />
      </div>
      <IndicatorExample />
    </section>
  );
}
