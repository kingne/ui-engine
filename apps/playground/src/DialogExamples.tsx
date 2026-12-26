import { useDialog } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '../../../registry/ui/dialog';

const shortcuts = [
  { key: 'Tab', action: '下一项' },
  { key: 'Shift + Tab', action: '上一项' },
  { key: 'Esc', action: '关闭对话框' },
];

function WorkspaceDialog() {
  const [name, setName] = useState('UI Engine');
  const [draft, setDraft] = useState(name);
  const [open, setOpen] = useState(false);
  const dialog = useDialog({
    open,
    onOpenChange(next) {
      if (next) setDraft(name);
      setOpen(next);
    },
  });

  return (
    <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="dialog-workspace">
      <h3 id="dialog-workspace" className="font-semibold">
        受控 · 自由组合
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">
        保存后更新工作区名称，取消会放弃本次修改。
      </p>
      <div className="mt-5 flex items-center gap-3">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 font-semibold text-primary"
          aria-hidden="true"
        >
          {Array.from(name)[0]?.toUpperCase()}
        </span>
        <strong className="min-w-0 flex-1 truncate text-sm">{name}</strong>
        <DialogTrigger dialog={dialog} className="shrink-0">
          重命名
        </DialogTrigger>
      </div>
      <DialogContent dialog={dialog} aria-labelledby={dialog.titleId}>
        <h2 id={dialog.titleId}>重命名工作区</h2>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim()) return;
            setName(draft.trim());
            dialog.close();
          }}
        >
          <label className="block text-sm" htmlFor="workspace-name">
            工作区名称
          </label>
          <input
            id="workspace-name"
            className="mt-2 h-10 w-full rounded-lg border border-border px-3 text-sm"
            required
            maxLength={32}
            value={draft}
            onChange={(event) => setDraft(event.currentTarget.value)}
          />
          <div className="mt-6 flex justify-end gap-2">
            <DialogClose dialog={dialog}>取消</DialogClose>
            <button
              type="submit"
              disabled={!draft.trim()}
              className="min-h-10 cursor-pointer rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground enabled:hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              保存
            </button>
          </div>
        </form>
      </DialogContent>
    </section>
  );
}

export function DialogExamples() {
  return (
    <section aria-labelledby="dialog-title" className="mt-9">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="dialog-title" className="text-3xl font-semibold tracking-tight">
          Dialog
        </h2>
        <p className="text-sm text-muted-foreground">
          <kbd>Tab</kbd> 移动焦点 <kbd className="ml-2">Esc</kbd> 关闭
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <section className="panel p-4 sm:p-6" aria-labelledby="dialog-shortcuts">
          <h3 id="dialog-shortcuts" className="font-semibold">
            非受控 · 默认组合
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            关闭对话框后，焦点会回到打开它的按钮。
          </p>
          <Dialog trigger="查看快捷键" title="对话框快捷键" triggerClassName="mt-5">
            <dl className="divide-y divide-border text-sm">
              {shortcuts.map(({ key, action }) => (
                <div key={key} className="flex items-center justify-between gap-2 py-3">
                  <dt>{action}</dt>
                  <dd>
                    <kbd>{key}</kbd>
                  </dd>
                </div>
              ))}
            </dl>
          </Dialog>
        </section>
        <WorkspaceDialog />
      </div>
    </section>
  );
}
