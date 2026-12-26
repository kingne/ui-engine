import { Portal, useSelect } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { Select, SelectContent, SelectOption, SelectTrigger } from '../../../registry/ui/select';

const frequencies = [
  { value: 'daily', label: '每天一次' },
  { value: 'weekly', label: '每周一次' },
  { value: 'monthly', label: '每月一次' },
];

function DigestForm() {
  const [submitted, setSubmitted] = useState<string>();
  return (
    <form
      className="panel p-4 sm:p-6"
      aria-labelledby="select-form"
      onReset={() => setSubmitted(undefined)}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSubmitted(String(data.get('frequency')));
      }}
    >
      <h3 id="select-form" className="font-semibold">
        非受控 · 表单提交
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">选择摘要频率，提交后查看表单值。</p>
      <Select
        aria-label="摘要频率"
        className="mt-5"
        items={frequencies}
        name="frequency"
        defaultValue="weekly"
      />
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
        >
          提交
        </button>
        <button type="reset" className="text-action">
          重置
        </button>
        <output className="font-mono text-xs text-muted-foreground">
          {submitted && `frequency=${submitted}`}
        </output>
      </div>
    </form>
  );
}

const priorities = [
  { value: 'low', label: '低', color: 'bg-sky-500' },
  { value: 'normal', label: '普通', color: 'bg-emerald-500' },
  { value: 'high', label: '高', color: 'bg-amber-500', disabled: true },
  { value: 'urgent', label: '紧急', color: 'bg-rose-500' },
];

function PriorityPicker() {
  const [value, setValue] = useState<string | null>(null);
  const select = useSelect({ items: priorities, value, onValueChange: setValue });
  const current = priorities.find((item) => item.value === value);
  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="select-priority">
      <h3 id="select-priority" className="font-semibold">
        受控 · Portal
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">方向键跳过禁用项，Esc 取消本次选择。</p>
      <SelectTrigger select={select} aria-label="任务优先级" className="mt-5">
        {current && <span className={`size-2 rounded-full ${current.color}`} />}
        {current?.label ?? '选择优先级'}
      </SelectTrigger>
      <Portal>
        <SelectContent select={select}>
          {priorities.map((item) => (
            <SelectOption key={item.value} select={select} value={item.value}>
              <span className={`size-2 rounded-full ${item.color}`} />
              {item.label}
              {item.disabled && <span className="ms-auto text-xs">不可用</span>}
            </SelectOption>
          ))}
        </SelectContent>
      </Portal>
      <div className="mt-4 flex items-center gap-4 text-sm">
        <output>
          当前值 <code className="text-primary">{value ?? 'null'}</code>
        </output>
        <button
          type="button"
          className="text-action"
          disabled={!current}
          onClick={() => setValue(null)}
        >
          清除
        </button>
      </div>
    </section>
  );
}

export function SelectExamples() {
  return (
    <section aria-labelledby="select-title" className="mt-9">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="select-title" className="text-3xl font-semibold tracking-tight">
          Select
        </h2>
        <p className="text-sm text-muted-foreground">
          <kbd>↑</kbd> <kbd>↓</kbd> 浏览，<kbd>Enter</kbd> 确认
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <DigestForm />
        <PriorityPicker />
      </div>
    </section>
  );
}
