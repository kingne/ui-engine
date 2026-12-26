import { usePagination } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { Pagination, PaginationButton } from '../../../registry/ui/pagination';

function Archive() {
  const [page, setPage] = useState(6);
  const first = (page - 1) * 10 + 1;
  return (
    <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="archive-title">
      <h3 id="archive-title" className="font-semibold">
        受控 · 归档记录
      </h3>
      <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
        第 {first}–{Math.min(first + 9, 236)} 条，共 236 条
      </p>
      <Pagination
        className="mt-5"
        aria-label="归档记录分页"
        pageCount={24}
        page={page}
        onPageChange={setPage}
      />
    </section>
  );
}

const drafts = [
  ['首页改版', '陈晨'],
  ['图标使用指南', '林悦'],
  ['新成员入门手册', '李然'],
  ['品牌色更新', '王宁'],
  ['季度设计回顾', '林悦'],
];

function Drafts() {
  const pagination = usePagination({ pageCount: drafts.length });
  const draft = drafts[pagination.page - 1];
  return (
    <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="draft-title">
      <h3 id="draft-title" className="font-semibold">
        非受控组合 · 草稿预览
      </h3>
      <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
        {draft?.[0]} · {draft?.[1]}
      </p>
      <nav aria-label="草稿分页" className="mt-5 flex items-center gap-3">
        <PaginationButton pagination={pagination} page="previous" aria-label="上一篇">
          上一篇
        </PaginationButton>
        <span className="text-sm tabular-nums">
          {pagination.page} / {pagination.pageCount}
        </span>
        <PaginationButton pagination={pagination} page="next" aria-label="下一篇">
          下一篇
        </PaginationButton>
        <button
          type="button"
          className="text-action ml-auto"
          disabled={pagination.page === 1}
          onClick={() => pagination.goTo(1)}
        >
          回到开头
        </button>
      </nav>
    </section>
  );
}

export function PaginationExamples() {
  return (
    <section aria-labelledby="pagination-title" className="mt-9">
      <h2 id="pagination-title" className="mb-5 text-3xl font-semibold tracking-tight">
        Pagination
      </h2>
      <div className="grid gap-5 lg:grid-cols-2">
        <Archive />
        <Drafts />
      </div>
    </section>
  );
}
