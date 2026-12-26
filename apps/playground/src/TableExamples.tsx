import { type TableColumn, type TableSort, useTable } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { Pagination } from '../../../registry/ui/pagination';
import { Table, TableBody, TableHead } from '../../../registry/ui/table';
import { TextInput } from '../../../registry/ui/text-input';

const documents = [
  { id: 1, title: '品牌色使用规范', author: '林悦', views: 826 },
  { id: 2, title: '移动端布局指南', author: '王宁', views: 351 },
  { id: 3, title: '组件命名约定', author: '陈晨', views: 482 },
  { id: 4, title: '搜索体验调研', author: '李然', views: 206 },
  { id: 5, title: '图标设计指南', author: '林悦', views: 961 },
  { id: 6, title: '数据表格设计', author: '李然', views: 482 },
  { id: 7, title: '表单校验规范', author: '陈晨', views: 739 },
  { id: 8, title: '键盘导航指南', author: '王宁', views: 154 },
];
const columns: TableColumn<(typeof documents)[number]>[] = [
  { id: 'title', header: '文档', cell: (row) => <span className="font-medium">{row.title}</span> },
  { id: 'author', header: '作者', cell: (row) => row.author },
  { id: 'views', header: '浏览量', cell: (row) => row.views, compare: (a, b) => a.views - b.views },
];

const pageSize = 4;

function Library() {
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<TableSort | null>(null);
  const query = term.trim();
  const rows = documents.filter((row) => row.title.includes(query) || row.author.includes(query));
  const table = useTable({
    rows,
    columns,
    sort,
    onSortChange(next) {
      setSort(next);
      setPage(1);
    },
  });
  const start = (page - 1) * pageSize;
  return (
    <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="library-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="library-title" className="font-semibold">
          受控组合 · 文档库
        </h3>
        <TextInput
          aria-label="搜索文档"
          placeholder="搜索文档或作者"
          className="w-44 max-w-full"
          value={term}
          onValueChange={(next) => {
            setTerm(next);
            setPage(1);
          }}
        />
      </div>
      <div className="mt-4 overflow-x-auto rounded-lg border border-border">
        <table aria-labelledby="library-title" className="w-full whitespace-nowrap">
          <TableHead table={table} />
          <TableBody
            table={table}
            getRowKey={(row) => row.id}
            rows={table.rows.slice(start, start + pageSize)}
            emptyText="没有匹配的文档"
          />
        </table>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground" aria-live="polite">
          共 {rows.length} 篇
        </span>
        <Pagination
          className="w-36 justify-end"
          aria-label="文档库分页"
          pageCount={Math.ceil(rows.length / pageSize)}
          page={page}
          onPageChange={setPage}
        />
      </div>
    </section>
  );
}

const projects = [
  { name: '设计系统', done: 18, total: 24 },
  { name: '帮助中心', done: 12, total: 12 },
  { name: '移动端', done: 7, total: 20 },
  { name: '数据看板', done: 12, total: 20 },
];

const progressColumns: TableColumn<(typeof projects)[number]>[] = [
  { id: 'name', header: '项目', cell: (row) => row.name },
  { id: 'done', header: '已完成', cell: (row) => row.done, compare: (a, b) => a.done - b.done },
  {
    id: 'progress',
    header: '进度',
    compare: (a, b) => a.done / a.total - b.done / b.total,
    cell: (row) => (
      <div className="flex items-center gap-2">
        <progress
          className="h-2 w-16 appearance-none overflow-hidden rounded-full bg-muted [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:bg-primary"
          aria-label={`${row.name}进度`}
          value={row.done}
          max={row.total}
        />
        {Math.round((row.done / row.total) * 100)}%
      </div>
    ),
  },
];

export function TableExamples() {
  return (
    <section aria-labelledby="table-title" className="mt-9">
      <h2 id="table-title" className="mb-5 text-3xl font-semibold tracking-tight">
        Table
      </h2>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="projects-title">
          <h3 id="projects-title" className="font-semibold">
            非受控 · 项目进度
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            点击带箭头的列名，依次切换升序、降序和原始顺序。
          </p>
          <div className="mt-5 overflow-x-auto rounded-lg border border-border">
            <Table
              aria-labelledby="projects-title"
              rows={projects}
              columns={progressColumns}
              getRowKey={(row) => row.name}
              className="whitespace-nowrap"
              defaultSort={{ column: 'progress', direction: 'descending' }}
            />
          </div>
        </section>
        <Library />
      </div>
    </section>
  );
}
