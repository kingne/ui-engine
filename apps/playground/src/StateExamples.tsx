import type { WritableField } from '@kingne/ui-engine-core';
import { useField, useFieldState, useToggle } from '@kingne/ui-engine-react';
import { Profiler, type ReactNode, useState } from 'react';
import { Toggle } from '../../../registry/ui/toggle';
import { Search } from './Search';
import { SharedField } from './SharedField';

const paths = {
  bookmark: 'M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z',
  pin: 'm15 3 6 6-3 1-4 5-1 4-8-8 4-1 5-4ZM9 15l-6 6',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  bell: 'M5 10a7 7 0 1 1 14 0c0 4 2 5 2 7H3c0-2 2-3 2-7m5 10q2 2 4 0',
  star: 'm12 2 3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1Z',
};

function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}

function Example({
  title,
  detail,
  children,
}: {
  title: string;
  detail: string;
  children: ReactNode;
}) {
  return (
    <div className="example">
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
      </div>
      {children}
      <code aria-hidden="true" className="value" />
    </div>
  );
}

function CustomToggle() {
  const { pressed, toggle } = useToggle();
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={toggle}
      className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full border
        border-dashed border-primary/60 text-sm font-medium text-primary hover:bg-primary/5
        aria-pressed:border-solid aria-pressed:bg-primary/10 aria-pressed:[&_svg]:fill-current"
    >
      <Icon name="star" /> 星标
    </button>
  );
}

export function ToggleExamples() {
  const [pinned, setPinned] = useState(true);
  const [requests, setRequests] = useState(0);
  return (
    <form className="panel divide-y divide-border" onSubmit={(event) => event.preventDefault()}>
      <div className="example headings" aria-hidden="true">
        <span>用法</span>
        <span>交互示例</span>
        <code>aria-pressed</code>
      </div>
      <Example title="非受控" detail="按钮自行管理状态">
        <Toggle>
          <Icon name="bookmark" /> 收藏
        </Toggle>
      </Example>
      <Example title="受控" detail="父组件接受每次更新">
        <Toggle pressed={pinned} onPressedChange={setPinned}>
          <Icon name="pin" /> 置顶
        </Toggle>
      </Example>
      <Example title="父级拒绝" detail={`保持锁定，已拒绝 ${requests} 次请求`}>
        <Toggle pressed onPressedChange={() => setRequests((n) => n + 1)}>
          <Icon name="lock" /> 锁定
        </Toggle>
      </Example>
      <Example title="禁用" detail="无法点击，Tab 跳过此项">
        <Toggle disabled>
          <Icon name="bell" /> 通知
        </Toggle>
      </Example>
      <Example title="自定义 Hook" detail="使用 useToggle 绑定原生按钮">
        <CustomToggle />
      </Example>
    </form>
  );
}

function FormatButton({ label, field }: { label: string; field: WritableField<boolean> }) {
  const pressed = useField(field);
  return (
    <Toggle pressed={pressed} onPressedChange={(value) => field.set(value)}>
      {label}
    </Toggle>
  );
}

function log(id: string, phase: string) {
  console.log(id, phase);
}

function Fields() {
  const bold = useFieldState(false);
  const italic = useFieldState(false);
  return (
    <section id="fields" className="panel p-6">
      <h2 className="font-semibold">
        独立订阅 <code>Field</code>
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">切换格式，在控制台查看各按钮的渲染记录。</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Profiler id="Bold" onRender={log}>
          <FormatButton field={bold} label="加粗" />
        </Profiler>
        <Profiler id="Italic" onRender={log}>
          <FormatButton field={italic} label="斜体" />
        </Profiler>
        <button
          type="button"
          className="text-action"
          onClick={() => {
            bold.set(false);
            italic.set(false);
          }}
        >
          重置格式
        </button>
      </div>
    </section>
  );
}

export function StateExamples() {
  return (
    <section className="mt-10">
      <h2 className="text-2xl font-semibold">Field 与 AsyncField</h2>
      <SharedField />
      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
        <Fields />
        <Search />
      </div>
    </section>
  );
}
