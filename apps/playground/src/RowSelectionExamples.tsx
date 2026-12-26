import { useRowSelection } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { CheckboxGroupAll, CheckboxGroupItem } from '../../../registry/ui/checkbox-group';
import { Pagination } from '../../../registry/ui/pagination';
import { Table } from '../../../registry/ui/table';

const files = [
  { id: 'brief', title: '项目简报', type: 'PDF', locked: false },
  { id: 'icons', title: '图标资源', type: 'SVG', locked: false },
  { id: 'design', title: '设计源文件', type: 'FIG', locked: true },
];

function ExportFiles() {
  const selection = useRowSelection({
    rows: files,
    getRowKey: (file) => file.id,
    isRowDisabled: (file) => file.locked,
    defaultValue: ['brief'],
  });

  return (
    <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="export-files-title">
      <h3 id="export-files-title" className="font-semibold">
        非受控 · 选择导出文件
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">全选会跳过无导出权限的文件。</p>
      <div className="mt-4 overflow-x-auto rounded-lg border border-border">
        <Table
          aria-labelledby="export-files-title"
          rows={files}
          getRowKey={(file) => file.id}
          className="whitespace-nowrap"
          columns={[
            {
              id: 'selection',
              header: <CheckboxGroupAll group={selection.page} aria-label="全选可导出文件" />,
              cell: (file) => (
                <CheckboxGroupItem group={selection.page} value={file.id} aria-label={file.title} />
              ),
            },
            { id: 'title', header: '文件', cell: (file) => file.title },
            { id: 'type', header: '格式', cell: (file) => file.type },
            { id: 'access', header: '权限', cell: (file) => (file.locked ? '仅查看' : '可导出') },
          ]}
        />
      </div>
      <div className="mt-4 flex items-center justify-between text-sm">
        <output className="text-muted-foreground">已选 {selection.value.length} 个文件</output>
        <button type="button" className="text-action" onClick={selection.reset}>
          恢复默认
        </button>
      </div>
    </section>
  );
}

const people = [
  { id: 'lin', name: '林悦', team: '设计' },
  { id: 'wang', name: '王宁', team: '研发' },
  { id: 'li', name: '李然', team: '产品' },
  { id: 'chen', name: '陈晨', team: '设计' },
  { id: 'zhou', name: '周扬', team: '研发' },
  { id: 'lu', name: '陆晴', team: '运营' },
];
const pageSize = 3;

function Reviewers() {
  const [page, setPage] = useState(1);
  const [value, setValue] = useState<string[]>(['lin']);
  const start = (page - 1) * pageSize;
  const rows = people.slice(start, start + pageSize);
  const selection = useRowSelection({
    rows,
    getRowKey: (person) => person.id,
    value,
    onValueChange: setValue,
  });
  const names = people
    .filter((person) => selection.isSelected(person.id))
    .map((person) => person.name);

  return (
    <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="reviewers-title">
      <h3 id="reviewers-title" className="font-semibold">
        受控 · 跨页选择评审人
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">表头只切换本页，翻页后保留已选成员。</p>
      <div className="mt-4 overflow-x-auto rounded-lg border border-border">
        <Table
          aria-labelledby="reviewers-title"
          rows={rows}
          getRowKey={(person) => person.id}
          columns={[
            {
              id: 'selection',
              header: <CheckboxGroupAll group={selection.page} aria-label="全选本页评审人" />,
              cell: (person) => (
                <CheckboxGroupItem
                  group={selection.page}
                  value={person.id}
                  aria-label={person.name}
                />
              ),
            },
            { id: 'name', header: '姓名', cell: (person) => person.name },
            { id: 'team', header: '团队', cell: (person) => person.team },
          ]}
        />
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground">
          本页已选 {selection.page.value.length} 人
        </span>
        <Pagination
          className="w-36 justify-end"
          aria-label="评审人分页"
          page={page}
          pageCount={Math.ceil(people.length / pageSize)}
          onPageChange={setPage}
        />
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3 text-sm">
        <output>
          共选 {names.length} 人{names.length > 0 && ` · ${names.join('、')}`}
        </output>
        <button
          type="button"
          className="text-action shrink-0"
          disabled={!value.length}
          onClick={() => setValue([])}
        >
          全部清空
        </button>
      </div>
    </section>
  );
}

export function RowSelectionExamples() {
  return (
    <section aria-labelledby="row-selection-title" className="mt-9">
      <h2 id="row-selection-title" className="mb-5 text-3xl font-semibold tracking-tight">
        Row Selection
      </h2>
      <div className="grid gap-5 lg:grid-cols-2">
        <ExportFiles />
        <Reviewers />
      </div>
    </section>
  );
}
