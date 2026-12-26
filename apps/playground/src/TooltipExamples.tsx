import { Portal, useTooltip } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../../registry/ui/tooltip';

function PinExample() {
  const [pinned, setPinned] = useState(false);
  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="tooltip-pin">
      <h3 id="tooltip-pin" className="font-semibold">
        非受控 · 原地渲染
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">
        悬停 400ms 查看说明，移入提示框可继续阅读。
      </p>
      <Tooltip
        trigger="置顶项目"
        triggerProps={{
          'aria-pressed': pinned,
          className: 'mt-5 aria-pressed:border-primary aria-pressed:text-primary',
          onClick: () => setPinned(!pinned),
        }}
      >
        {pinned ? '再次点击，恢复原来的排序' : '将此项目固定在列表顶部'}
      </Tooltip>
    </section>
  );
}

function ZoomExample() {
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(100);
  const tooltip = useTooltip({ open, onOpenChange: setOpen, delay: 0 });
  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="tooltip-zoom">
      <h3 id="tooltip-zoom" className="font-semibold">
        受控 · Portal
      </h3>
      <p
        className="mt-2 text-sm text-muted-foreground"
        style={{ fontSize: `${(0.875 * zoom) / 100}rem` }}
      >
        悬停立即提示，点击放大这段文字。
      </p>
      <div className="mt-5 flex items-center gap-3">
        <TooltipTrigger
          tooltip={tooltip}
          aria-label="放大文字"
          onClick={() => setZoom(Math.min(zoom + 10, 150))}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <circle cx="8.5" cy="8.5" r="6" />
            <path d="m13 13 4.5 4.5M6 8.5h5M8.5 6v5" />
          </svg>
        </TooltipTrigger>
        <output className="text-sm tabular-nums">{zoom}%</output>
        <button
          type="button"
          className="text-action"
          disabled={zoom === 100}
          onClick={() => setZoom(100)}
        >
          重置
        </button>
      </div>
      <Portal>
        <TooltipContent tooltip={tooltip} side="bottom" align="start">
          {zoom === 150 ? '已达到最大字号' : `放大到 ${zoom + 10}%`}
        </TooltipContent>
      </Portal>
    </section>
  );
}

export function TooltipExamples() {
  return (
    <section aria-labelledby="tooltip-title" className="mt-9">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="tooltip-title" className="text-3xl font-semibold tracking-tight">
          Tooltip
        </h2>
        <p className="text-sm text-muted-foreground">
          <kbd>Tab</kbd> 聚焦立即显示，按 <kbd>Esc</kbd> 关闭
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <PinExample />
        <ZoomExample />
      </div>
    </section>
  );
}
