import { useCheckboxGroup } from '@kingne/ui-engine-react';
import { useState } from 'react';
import {
  CheckboxGroup,
  CheckboxGroupAll,
  CheckboxGroupItem,
  CheckboxGroupRoot,
} from '../../../registry/ui/checkbox-group';

const channels = [
  { value: 'email', label: '邮件' },
  { value: 'push', label: '应用推送' },
  { value: 'sms', label: '短信（暂不可用）', disabled: true },
];

function NotificationForm() {
  const [submitted, setSubmitted] = useState<string>();
  return (
    <form
      className="panel p-4 sm:p-6"
      aria-labelledby="group-notifications"
      onSubmit={(event) => {
        event.preventDefault();
        const values = new FormData(event.currentTarget).getAll('channel');
        setSubmitted(values.join(', ') || '未选择');
      }}
      onReset={() => setSubmitted(undefined)}
    >
      <h3 id="group-notifications" className="font-semibold">
        非受控 · 通知渠道
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">全选跳过禁用项，提交时按选项顺序读取。</p>
      <CheckboxGroup
        legend="接收通知的方式"
        selectAllLabel="全选可用渠道"
        name="channel"
        defaultValue={['email']}
        items={channels}
        className="mt-5"
      />
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
        >
          查看提交值
        </button>
        <button type="reset" className="text-action">
          重置
        </button>
        <output className="font-mono text-xs text-muted-foreground">{submitted}</output>
      </div>
    </form>
  );
}

const columns = [
  { value: 'backlog', label: '待处理', color: 'bg-zinc-400', count: 8 },
  { value: 'active', label: '进行中', color: 'bg-sky-500', count: 3 },
  { value: 'done', label: '已完成', color: 'bg-emerald-500', count: 12 },
];

function ColumnPicker() {
  const [value, setValue] = useState(['backlog', 'active']);
  const [notice, setNotice] = useState('');
  const group = useCheckboxGroup({
    items: columns,
    value,
    onValueChange(next) {
      if (!next.length) {
        setNotice('请至少保留一列');
        return;
      }
      setNotice('');
      setValue(next);
    },
  });

  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="group-board">
      <h3 id="group-board" className="font-semibold">
        受控 · 看板列
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">至少保留一列，尝试取消全部选择。</p>
      <CheckboxGroupRoot group={group} legend="显示的列" className="mt-5">
        <label htmlFor="board-all" className="flex cursor-pointer items-center gap-3">
          <CheckboxGroupAll group={group} id="board-all" />
          显示全部
          <span className="ms-auto text-xs text-muted-foreground">
            已选 {value.length} / {columns.length}
          </span>
        </label>
        {columns.map((column) => (
          <label
            key={column.value}
            htmlFor={`board-${column.value}`}
            className="flex cursor-pointer items-center gap-3"
          >
            <CheckboxGroupItem group={group} id={`board-${column.value}`} value={column.value} />
            <span className={`size-2 rounded-full ${column.color}`} />
            {column.label}
            <span className="ms-auto text-xs tabular-nums text-muted-foreground">
              {column.count} 项
            </span>
          </label>
        ))}
      </CheckboxGroupRoot>
      <output className="mt-5 block text-sm text-muted-foreground">
        {notice ||
          `显示 ${columns.filter((column) => group.isChecked(column.value)).reduce((sum, column) => sum + column.count, 0)} 项任务`}
      </output>
    </section>
  );
}

export function CheckboxGroupExamples() {
  return (
    <section aria-labelledby="checkbox-group-title" className="mt-9">
      <h2 id="checkbox-group-title" className="mb-5 text-3xl font-semibold tracking-tight">
        CheckboxGroup
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <NotificationForm />
        <ColumnPicker />
      </div>
    </section>
  );
}
