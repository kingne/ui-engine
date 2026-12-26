import { Portal, useDropdownMenu } from '@kingne/ui-engine-react';
import { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../../registry/ui/dropdown-menu';

function Chevron() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="m4 6 4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const projects = [
  { name: 'Studio', time: '10:30' },
  { name: 'Atlas', time: '09:15' },
  { name: 'Orbit', time: '08:45' },
];
const sortOptions = [
  { value: 'updated', label: '最近更新' },
  { value: 'owner', label: '按负责人（暂无数据）', disabled: true },
  { value: 'name', label: '按名称排序' },
];

function ProjectSort() {
  const [sort, setSort] = useState('updated');
  const sorted =
    sort === 'name' ? [...projects].sort((a, b) => a.name.localeCompare(b.name)) : projects;
  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="menu-sort">
      <h3 id="menu-sort" className="font-semibold">
        非受控 · 项目排序
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">方向键会跳过不可用的排序方式。</p>
      <DropdownMenu
        trigger={
          <>
            {sortOptions.find((item) => item.value === sort)?.label}
            <Chevron />
          </>
        }
        triggerProps={{ className: 'mt-5' }}
        items={sortOptions}
        onSelect={setSort}
      />
      <ul className="mt-3 divide-y divide-border text-sm" aria-live="polite">
        {sorted.map(({ name, time }) => (
          <li key={name} className="flex justify-between py-2">
            {name}
            <time className="tabular-nums text-muted-foreground">{time}</time>
          </li>
        ))}
      </ul>
    </section>
  );
}

const stages = [
  { value: 'todo', label: '待处理', color: 'bg-zinc-400' },
  { value: 'doing', label: '进行中', color: 'bg-sky-500' },
  { value: 'review', label: '待评审', color: 'bg-amber-500' },
  { value: 'done', label: '已完成', color: 'bg-emerald-500' },
];

function TaskActions() {
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState('doing');
  const current = stages.find((item) => item.value === stage);
  const items = stages.map((item) => ({ ...item, disabled: item.value === stage }));
  const menu = useDropdownMenu({ items, open, onOpenChange: setOpen, onSelect: setStage });
  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="menu-task">
      <h3 id="menu-task" className="font-semibold">
        受控 · Portal
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">选择新的任务状态，当前状态不可重复选择。</p>
      <div className="mt-5 rounded-xl border border-border p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">UI-128</span>
          <span className="inline-flex items-center gap-2 text-sm" aria-live="polite">
            <span className={`size-2 rounded-full ${current?.color}`} />
            {current?.label}
          </span>
        </div>
        <p className="mt-2 text-sm font-medium">补充键盘操作说明</p>
        <DropdownMenuTrigger menu={menu} className="mt-4">
          更改状态
          <Chevron />
        </DropdownMenuTrigger>
      </div>
      <Portal>
        <DropdownMenuContent menu={menu}>
          {items.map((item) => (
            <DropdownMenuItem key={item.value} menu={menu} value={item.value}>
              <span className={`size-2 rounded-full ${item.color}`} />
              {item.label}
              {item.disabled && <span className="ml-auto text-xs">当前</span>}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </Portal>
    </section>
  );
}

export function DropdownMenuExamples() {
  return (
    <section aria-labelledby="dropdown-menu-title" className="mt-9">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="dropdown-menu-title" className="text-3xl font-semibold tracking-tight">
          DropdownMenu
        </h2>
        <p className="text-sm text-muted-foreground">
          <kbd>↑</kbd> <kbd>↓</kbd> 移动焦点，<kbd>Enter</kbd> 选择，<kbd>Esc</kbd> 关闭
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <ProjectSort />
        <TaskActions />
      </div>
    </section>
  );
}
