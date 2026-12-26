import { useCollapsible, useDialog } from '@kingne/ui-engine-react';
import {
  AlertDialog,
  Badge,
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  DialogClose,
  DialogTrigger,
  Drawer,
  DrawerContent,
  EmptyState,
  FormField,
  SegmentedControl,
  Steps,
  Switch,
  TextInput,
} from '@kingne/ui-engine-react/ui';
import { useId, useState } from 'react';

export function CollapsibleExamples() {
  const autosaveId = useId();
  const [open, setOpen] = useState(true);
  const details = useCollapsible({ open, onOpenChange: setOpen });
  return (
    <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2">
      <Collapsible trigger="高级选项">
        <label htmlFor={autosaveId} className="flex items-center justify-between gap-3">
          自动保存草稿 <Switch id={autosaveId} defaultChecked />
        </label>
      </Collapsible>
      <section className="panel p-2">
        <CollapsibleTrigger collapsible={details}>共享设置</CollapsibleTrigger>
        <CollapsibleContent collapsible={details}>
          <p className="mb-3">仅受邀请的成员可以查看此文档。</p>
          <Button variant="outline" size="sm" onClick={details.close}>
            收起设置
          </Button>
        </CollapsibleContent>
      </section>
    </div>
  );
}

export function DrawerExamples() {
  const completedId = useId();
  const [side, setSide] = useState<'left' | 'right' | 'top' | 'bottom'>('right');
  const dialog = useDialog();
  return (
    <div className="panel flex flex-wrap items-center gap-4 p-6">
      <SegmentedControl
        legend="抽屉位置"
        value={side}
        items={[
          { value: 'left', label: '左' },
          { value: 'right', label: '右' },
          { value: 'top', label: '上' },
          { value: 'bottom', label: '下' },
        ]}
        onValueChange={(next) => {
          if (next === 'left' || next === 'right' || next === 'top' || next === 'bottom')
            setSide(next);
        }}
      />
      <Drawer side={side} trigger="打开抽屉" title="显示设置" closeLabel="完成">
        <label htmlFor={completedId} className="flex items-center justify-between gap-4 text-sm">
          显示已完成任务 <Switch id={completedId} defaultChecked />
        </label>
      </Drawer>
      <DialogTrigger dialog={dialog}>自定义底部抽屉</DialogTrigger>
      <DrawerContent dialog={dialog} side="bottom" aria-labelledby={dialog.titleId}>
        <h2 id={dialog.titleId}>导出项目</h2>
        <p className="mb-5 text-sm text-muted-foreground">
          导出内容包含项目名称、负责人和任务进度。
        </p>
        <DialogClose dialog={dialog}>返回项目</DialogClose>
      </DrawerContent>
    </div>
  );
}

export function AlertDialogExamples() {
  const [archived, setArchived] = useState(false);
  const [open, setOpen] = useState(false);
  return (
    <div className="panel flex flex-wrap items-center gap-4 p-6">
      <Badge tone={archived ? 'neutral' : 'success'}>{archived ? '已归档' : '进行中'}</Badge>
      <AlertDialog
        trigger={archived ? '恢复项目' : '归档项目'}
        title={archived ? '恢复这个项目？' : '归档这个项目？'}
        description={
          archived ? '项目会重新出现在进行中的列表里。' : '归档后项目将移出当前列表，之后可以恢复。'
        }
        confirmLabel={archived ? '确认恢复' : '确认归档'}
        open={open}
        onOpenChange={setOpen}
        onConfirm={() => setArchived(!archived)}
      />
    </div>
  );
}

const steps = [
  { value: 'name', label: '命名项目' },
  { value: 'team', label: '邀请成员' },
  { value: 'ready', label: '完成设置' },
];
export function StepsExamples() {
  const orientationId = useId();
  const [index, setIndex] = useState(0);
  const [vertical, setVertical] = useState(false);
  const [name, setName] = useState('设计工作区');
  const [team, setTeam] = useState('');
  const current = steps[index];
  if (!current) return null;
  return (
    <div className="panel grid max-w-2xl gap-6 p-6">
      <label htmlFor={orientationId} className="flex items-center gap-3 text-sm">
        <Switch id={orientationId} checked={vertical} onCheckedChange={setVertical} />
        纵向排列
      </label>
      <Steps
        aria-label="创建项目"
        items={steps}
        current={current.value}
        orientation={vertical ? 'vertical' : 'horizontal'}
      />
      {index === 0 ? (
        <FormField label="项目名称" required>
          {(control) => <TextInput {...control} value={name} onValueChange={setName} />}
        </FormField>
      ) : index === 1 ? (
        <FormField label="成员姓名" description="可以稍后再邀请。">
          {(control) => <TextInput {...control} value={team} onValueChange={setTeam} />}
        </FormField>
      ) : (
        <output className="wrap-anywhere text-sm">
          项目「{name}」已就绪。{team && `已邀请 ${team}。`}
        </output>
      )}
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          上一步
        </Button>
        {index < steps.length - 1 ? (
          <Button disabled={!name.trim()} onClick={() => setIndex(index + 1)}>
            下一步
          </Button>
        ) : (
          <Button
            onClick={() => {
              setIndex(0);
              setName('');
              setTeam('');
            }}
          >
            重新开始
          </Button>
        )}
      </div>
    </div>
  );
}

export function EmptyStateExamples() {
  const [showAll, setShowAll] = useState(false);
  if (showAll)
    return (
      <div className="panel flex flex-wrap items-center justify-between gap-3 p-6 text-sm">
        <span>组件库开发计划</span>
        <Button variant="outline" onClick={() => setShowAll(false)}>
          恢复筛选
        </Button>
      </div>
    );
  return (
    <EmptyState
      title="没有匹配的项目"
      description="当前筛选条件下没有可显示的项目。"
      icon={
        <svg
          viewBox="0 0 24 24"
          width="23"
          height="23"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
          <path d="M3 10h18" />
        </svg>
      }
    >
      <Button onClick={() => setShowAll(true)}>清除筛选</Button>
    </EmptyState>
  );
}
