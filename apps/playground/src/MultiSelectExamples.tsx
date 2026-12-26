import { Portal, useMultiSelect } from '@kingne/ui-engine-react';
import { useState } from 'react';
import {
  MultiSelect,
  MultiSelectContent,
  MultiSelectTrigger,
} from '../../../registry/ui/multi-select';
import { Table } from '../../../registry/ui/table';

const topics = [
  { value: 'design', label: '产品设计' },
  { value: 'frontend', label: '前端开发' },
  { value: 'data', label: '数据分析' },
  { value: 'research', label: '用户研究' },
  { value: 'operations', label: '内容运营（暂停）', disabled: true },
];

function Subscriptions() {
  const [result, setResult] = useState<string>();
  return (
    <form
      className="panel min-w-0 p-4 sm:p-6"
      aria-labelledby="subscriptions-title"
      onSubmit={(event) => {
        event.preventDefault();
        setResult(new FormData(event.currentTarget).getAll('topic').join(', ') || '未选择');
      }}
      onReset={() => setResult(undefined)}
    >
      <h3 id="subscriptions-title" className="font-semibold">
        非受控 · 订阅主题
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">
        搜索并勾选多个主题，按 Esc 收起并保留选择。
      </p>
      <div className="mt-5 mb-2 text-sm font-medium" id="topics-label">
        感兴趣的主题
      </div>
      <MultiSelect
        aria-labelledby="topics-label"
        name="topic"
        items={topics}
        defaultValue={['design', 'data']}
        placeholder="选择主题"
        contentProps={{ searchPlaceholder: '搜索主题' }}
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
      </div>
      <output className="mt-3 block break-words font-mono text-xs text-muted-foreground">
        {result}
      </output>
    </form>
  );
}

const teams = [
  { value: 'design', label: '设计', alias: 'design' },
  { value: 'dev', label: '研发', alias: 'engineering' },
  { value: 'product', label: '产品', alias: 'product' },
  { value: 'ops', label: '运营', alias: 'operations' },
];
const members = [
  { name: '林悦', team: 'design', title: '交互设计师' },
  { name: '王宁', team: 'dev', title: '前端工程师' },
  { name: '李然', team: 'product', title: '产品经理' },
  { name: '陈晨', team: 'design', title: '视觉设计师' },
  { name: '周扬', team: 'dev', title: '后端工程师' },
  { name: '陆晴', team: 'ops', title: '内容运营' },
];

function TeamFilter() {
  const [value, setValue] = useState<string[]>(['dev', 'product']);
  const multiSelect = useMultiSelect({
    items: teams,
    value,
    onValueChange: setValue,
    filter: (team, term) => team.label.includes(term) || team.alias.includes(term.toLowerCase()),
  });
  const rows = members.filter((person) => !value.length || value.includes(person.team));
  return (
    <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="team-filter-title">
      <h3 id="team-filter-title" className="font-semibold">
        受控组合 · 按团队筛选
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">
        用中文或英文查找团队，清空选择显示全部成员。
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <MultiSelectTrigger
          multiSelect={multiSelect}
          aria-label="筛选团队"
          placeholder="全部团队"
        />
        <Portal>
          <MultiSelectContent
            multiSelect={multiSelect}
            aria-label="筛选团队"
            searchPlaceholder="搜索团队"
          />
        </Portal>
        <output className="text-sm text-muted-foreground">共 {rows.length} 人</output>
      </div>
      <div className="mt-4 overflow-x-auto rounded-lg border border-border">
        <Table
          aria-label="团队成员"
          rows={rows}
          getRowKey={(row) => row.name}
          columns={[
            { id: 'name', header: '姓名', cell: (row) => row.name },
            {
              id: 'team',
              header: '团队',
              cell: (row) => teams.find((team) => team.value === row.team)?.label,
            },
            { id: 'title', header: '职位', cell: (row) => row.title },
          ]}
        />
      </div>
    </section>
  );
}

export function MultiSelectExamples() {
  return (
    <section className="mt-9" aria-labelledby="multi-select-title">
      <h2 id="multi-select-title" className="mb-5 text-3xl font-semibold tracking-tight">
        MultiSelect
      </h2>
      <div className="grid gap-5 lg:grid-cols-2">
        <Subscriptions />
        <TeamFilter />
      </div>
    </section>
  );
}
