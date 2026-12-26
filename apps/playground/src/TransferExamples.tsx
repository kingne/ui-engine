import { Button, Transfer } from '@kingne/ui-engine-react/ui';
import { useState } from 'react';

const members = [
  { value: 'shen', label: '沈宁 · 产品经理（主持人）', disabled: true },
  { value: 'lin', label: '林悦 · 交互设计' },
  { value: 'song', label: '宋雨 · 视觉设计（休假）', disabled: true },
  { value: 'xu', label: '许川 · 前端开发' },
  { value: 'jiang', label: '江澄 · 用户研究' },
  { value: 'li', label: '李晴 · 视觉设计' },
  { value: 'zhou', label: '周远 · 后端开发' },
  { value: 'chen', label: '陈晗 · 测试工程师' },
  { value: 'wu', label: '吴桐 · 产品运营' },
];

const initialAttendees = ['shen', 'jiang', 'zhou', 'chen'];

export function TransferExamples() {
  const [attendees, setAttendees] = useState(initialAttendees);
  const [resetKey, setResetKey] = useState(0);

  function reset() {
    setAttendees(initialAttendees);
    // Remount the lists to clear both searches and any pending checks.
    setResetKey((key) => key + 1);
  }

  return (
    <section aria-labelledby="transfer-title" className="mt-9">
      <h2 id="transfer-title" className="mb-5 text-3xl font-semibold tracking-tight">
        Transfer
      </h2>
      <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="review-attendees-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="review-attendees-title" className="font-semibold">
            受控示例 · 设计评审会
          </h3>
          <Button variant="outline" size="sm" onClick={reset}>
            重置名单
          </Button>
        </div>
        <p className="mt-2 mb-5 text-sm text-muted-foreground">
          在候选成员中搜索「设计」，全选后移入参会名单。休假成员无法加入，主持人不能移除。
        </p>
        <Transfer
          key={resetKey}
          aria-label="评审参会名单"
          items={members}
          value={attendees}
          onValueChange={setAttendees}
          sourceTitle="候选成员"
          targetTitle="参会成员"
          searchPlaceholder="搜索姓名或岗位"
        />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-sm">
          <span aria-live="polite" className="font-medium">
            参会人数 <span className="text-primary tabular-nums">{attendees.length}</span> 人
          </span>
          <span className="text-muted-foreground">上下键移动焦点，空格勾选，回车移动勾选项。</span>
        </div>
      </section>
    </section>
  );
}
