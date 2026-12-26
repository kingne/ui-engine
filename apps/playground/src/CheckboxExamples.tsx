import { type CheckboxState, useField, useFieldState } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { Checkbox } from '../../../registry/ui/checkbox';

const pages = ['项目概览', '任务列表', '成员管理'];

function PagePicker() {
  const selection = useFieldState(pages.slice(0, 2));
  const selected = useField(selection);
  const all: CheckboxState =
    selected.length === 0 ? false : selected.length === pages.length ? true : 'indeterminate';

  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="checkbox-pages">
      <h3 id="checkbox-pages" className="font-semibold">
        受控 · 批量选择
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">仅选中部分页面时，全选框显示横线。</p>
      <div className="mt-5 flex items-center justify-between border-b border-border pb-3">
        <label
          htmlFor="checkbox-all-pages"
          className="flex cursor-pointer items-center gap-3 text-sm font-medium"
        >
          <Checkbox
            id="checkbox-all-pages"
            checked={all}
            onCheckedChange={(next) => selection.set(next === true ? pages : [])}
          />
          全选页面
        </label>
        <output className="text-xs tabular-nums text-muted-foreground">
          已选 {selected.length} / {pages.length}
        </output>
      </div>
      <div className="mt-4 grid gap-4 ps-4">
        {pages.map((page) => (
          <label
            htmlFor={`checkbox-page-${page}`}
            className="flex cursor-pointer items-center gap-3 text-sm"
            key={page}
          >
            <Checkbox
              id={`checkbox-page-${page}`}
              checked={selected.includes(page)}
              onCheckedChange={(next) =>
                selection.update((current) =>
                  next === true ? [...current, page] : current.filter((item) => item !== page),
                )
              }
            />
            {page}
          </label>
        ))}
      </div>
    </section>
  );
}

function ExportForm() {
  const [submitted, setSubmitted] = useState<string>();
  return (
    <form
      className="panel p-4 sm:p-6"
      aria-labelledby="checkbox-export"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSubmitted(data.getAll('include').join(', ') || '空表单');
      }}
      onReset={() => setSubmitted(undefined)}
    >
      <h3 id="checkbox-export" className="font-semibold">
        非受控 · 导出内容
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">
        仅提交已选中且可用的选项。重置可恢复半选。
      </p>
      <div className="mt-5 grid gap-4 text-sm">
        <label htmlFor="checkbox-text" className="flex cursor-pointer items-center gap-3">
          <Checkbox id="checkbox-text" name="include" value="text" defaultChecked />
          正文
        </label>
        <label htmlFor="checkbox-images" className="flex cursor-pointer items-center gap-3">
          <Checkbox
            id="checkbox-images"
            name="include"
            value="images"
            defaultChecked="indeterminate"
          />
          图片
        </label>
        <label htmlFor="checkbox-comments" className="flex cursor-pointer items-center gap-3">
          <Checkbox id="checkbox-comments" name="include" value="comments" />
          评论
        </label>
        <label htmlFor="checkbox-history" className="flex items-center gap-3 text-muted-foreground">
          <Checkbox id="checkbox-history" name="include" value="history" defaultChecked disabled />
          历史版本（不可用）
        </label>
      </div>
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

export function CheckboxExamples() {
  return (
    <section aria-labelledby="checkbox-title" className="mt-9">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="checkbox-title" className="text-3xl font-semibold tracking-tight">
          Checkbox
        </h2>
        <p className="text-sm text-muted-foreground">
          按 <kbd>Space</kbd> 切换，半选时按下即选中
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <PagePicker />
        <ExportForm />
      </div>
    </section>
  );
}
