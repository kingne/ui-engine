import { Portal } from '@kingne/ui-engine-react';
import { useCallback, useState } from 'react';

const modes = [
  { value: 'inline', label: '原地渲染' },
  { value: 'body', label: 'document.body' },
  { value: 'custom', label: '自定义容器' },
  { value: 'shadow', label: 'ShadowRoot' },
] as const;

const zone =
  'flex min-h-20 items-center justify-center rounded-xl border border-dashed border-border bg-muted';

export function PortalExamples() {
  const [mode, setMode] = useState<(typeof modes)[number]['value']>('inline');
  const [count, setCount] = useState(0);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [shadow, setShadow] = useState<ShadowRoot | null>(null);
  const attachShadow = useCallback((host: HTMLDivElement | null) => {
    // StrictMode may attach the same host more than once.
    setShadow(host ? (host.shadowRoot ?? host.attachShadow({ mode: 'open' })) : null);
  }, []);

  // Page styles don't cross the shadow boundary. Keep the counter self-contained.
  const counter = (
    <button
      type="button"
      onClick={() => setCount((value) => value + 1)}
      style={{
        background: 'var(--primary)',
        color: 'var(--primary-foreground)',
        padding: '10px 18px',
        border: 0,
        borderRadius: 10,
        cursor: 'pointer',
        font: 'inherit',
        fontWeight: 500,
        fontSize: 14,
        lineHeight: '20px',
      }}
    >
      计数 +1 · {count}
    </button>
  );

  return (
    <section aria-labelledby="portal-title" className="mt-9">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 id="portal-title" className="text-3xl font-semibold tracking-tight">
          Portal
        </h2>
        <button type="button" className="text-action" onClick={() => setCount(0)}>
          重置计数
        </button>
      </div>
      <div className="panel p-4 sm:p-6">
        <fieldset className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
          <legend className="sr-only">挂载位置</legend>
          {modes.map(({ value, label }) => (
            <label key={value} className="flex cursor-pointer items-center gap-1.5">
              <input
                type="radio"
                name="portal-mode"
                className="accent-primary"
                value={value}
                checked={mode === value}
                onChange={() => setMode(value)}
              />
              {label}
            </label>
          ))}
        </fieldset>
        <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
          {mode === 'body'
            ? '按钮已挂到 document.body，在窗口右下角显示。'
            : '点击按钮后切换挂载位置，计数由父组件保留。'}
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <h3 className="mb-2 text-sm font-medium">原始位置</h3>
            <div className={zone}>
              {mode === 'inline' && counter}
              {mode === 'body' && (
                <Portal>
                  <div className="panel fixed right-4 bottom-4 z-10 flex items-center gap-3 p-2 pr-4">
                    {counter}
                    <button type="button" className="text-action" onClick={() => setMode('inline')}>
                      返回原位
                    </button>
                  </div>
                </Portal>
              )}
              {mode === 'custom' && <Portal container={container}>{counter}</Portal>}
              {mode === 'shadow' && <Portal container={shadow}>{counter}</Portal>}
            </div>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-medium">自定义容器</h3>
            <div className={zone} ref={setContainer} />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-medium">ShadowRoot</h3>
            <div className={zone} ref={attachShadow} />
          </div>
        </div>
      </div>
    </section>
  );
}
