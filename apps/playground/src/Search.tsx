import { AsyncField, CancelledError, TimeoutError } from '@kingne/ui-engine-core';
import { useField } from '@kingne/ui-engine-react';
import { useEffect, useState } from 'react';

// Local simulation lets the demo run offline.
function search(signal: AbortSignal, term: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => {
        if (term === 'error') reject(new Error('模拟查询失败'));
        else resolve(term);
      },
      term === 'slow' ? 2500 : 550,
    );
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });
}

export function Search() {
  const [task] = useState(() => new AsyncField(search, { timeoutMs: 1500 }));
  const state = useField(task);
  const [term, setTerm] = useState('Field');
  useEffect(() => () => task.cancel(), [task]);

  function start() {
    void task.run(term).catch((error) => {
      if (error instanceof CancelledError) return;
      const current = task.get();
      if (current.status !== 'error' || current.error !== error) console.error(error);
    });
  }

  return (
    <section className="panel p-6">
      <h2 className="font-semibold">
        异步查询 <code>AsyncField</code>
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">输入 slow 模拟超时，error 模拟失败。</p>
      <form
        className="mt-5 flex gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          start();
        }}
      >
        <input
          className="h-10 min-w-0 flex-1 rounded-lg border border-border px-3 text-sm"
          aria-label="关键词"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-foreground px-4 text-sm text-background"
        >
          查询
        </button>
        <button
          type="button"
          disabled={state.status !== 'pending'}
          className="text-action"
          onClick={() => task.cancel()}
        >
          取消
        </button>
      </form>
      <p className="mt-3 text-sm text-muted-foreground" role="status">
        {state.status === 'idle' && '等待输入'}
        {state.status === 'pending' && '查询中…'}
        {state.status === 'success' && `查询结果 · ${state.data}`}
        {state.status === 'error' &&
          (state.error instanceof TimeoutError ? '查询超时' : '查询失败')}
      </p>
    </section>
  );
}
