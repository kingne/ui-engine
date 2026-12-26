import { Portal, usePopover } from '@kingne/ui-engine-react';
import { useState } from 'react';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '../../../registry/ui/popover';

const labels = [
  { name: '设计', color: 'bg-violet-500' },
  { name: '开发', color: 'bg-sky-500' },
  { name: '待评审', color: 'bg-amber-500' },
  { name: '已完成', color: 'bg-emerald-500' },
] as const;

function LabelPicker() {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState<(typeof labels)[number]>(labels[0]);
  const popover = usePopover({ open, onOpenChange: setOpen });
  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="popover-labels">
      <h3 id="popover-labels" className="font-semibold">
        受控 · Portal
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">
        选择标签后自动关闭。浮层挂载到 document.body。
      </p>
      <div className="mt-5 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 text-sm" aria-live="polite">
          <span className={`size-2.5 rounded-full ${label.color}`} />
          {label.name}
        </span>
        <PopoverTrigger popover={popover}>
          更改标签
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="m4 6 4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </PopoverTrigger>
      </div>
      <Portal>
        <PopoverContent
          popover={popover}
          aria-labelledby={popover.titleId}
          align="end"
          className="w-60"
        >
          <div className="mb-2 flex items-center justify-between">
            <h2 id={popover.titleId} className="font-semibold">
              选择标签
            </h2>
            <PopoverClose popover={popover}>取消</PopoverClose>
          </div>
          {labels.map((item) => (
            <button
              type="button"
              key={item.name}
              aria-pressed={label === item}
              className="flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-3 hover:bg-muted aria-pressed:bg-primary/10 aria-pressed:text-primary"
              onClick={() => {
                setLabel(item);
                popover.close();
              }}
            >
              <span className={`size-2.5 rounded-full ${item.color}`} />
              {item.name}
              {label === item && (
                <span aria-hidden="true" className="ml-auto">
                  ✓
                </span>
              )}
            </button>
          ))}
        </PopoverContent>
      </Portal>
    </section>
  );
}

export function PopoverExamples() {
  return (
    <section aria-labelledby="popover-title" className="mt-9">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="popover-title" className="text-3xl font-semibold tracking-tight">
          Popover
        </h2>
        <p className="text-sm text-muted-foreground">
          点击外部或按 <kbd>Esc</kbd> 关闭
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <section className="panel p-4 sm:p-6" aria-labelledby="popover-inline">
          <h3 id="popover-inline" className="font-semibold">
            非受控 · 原地渲染
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">查看共享规则，浮层会跟随按钮移动。</p>
          <Popover
            trigger="查看共享规则"
            title="谁能查看项目？"
            closeLabel="知道了"
            align="start"
            triggerClassName="mt-5"
          >
            <p className="text-muted-foreground">
              仅工作区成员和受邀访客可查看。复制链接不会授予其他人访问权限。
            </p>
          </Popover>
        </section>
        <LabelPicker />
      </div>
    </section>
  );
}
