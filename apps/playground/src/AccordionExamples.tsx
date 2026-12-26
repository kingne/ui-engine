import { useAccordion } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { Accordion, AccordionPanel, AccordionTrigger } from '../../../registry/ui/accordion';

const questions = [
  {
    value: 'invite',
    label: '如何邀请成员？',
    content: '打开工作区设置，选择「成员」，再输入对方的邮箱发送邀请。',
  },
  {
    value: 'transfer',
    label: '转移所有权（仅限所有者）',
    content: '在成员列表中选择新的所有者。',
    disabled: true,
  },
  {
    value: 'exit',
    label: '退出工作区后可以重新加入吗？',
    content: '可以。请联系管理员重新发送邀请，原有的共享文档仍会保留。',
  },
];

const checks = [
  { value: 'content', label: '内容检查', tasks: ['校对标题和摘要', '检查文档链接'] },
  { value: 'access', label: '访问权限', tasks: ['确认可见范围', '关闭公开编辑'] },
];

function PublishChecklist() {
  const [value, setValue] = useState(['content']);
  const accordion = useAccordion({ items: checks, multiple: true, value, onValueChange: setValue });
  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="publish-checks">
      <div className="flex items-center justify-between gap-3">
        <h3 id="publish-checks" className="font-semibold">
          受控 · 发布清单
        </h3>
        <button
          type="button"
          className="text-action"
          onClick={() =>
            setValue(value.length === checks.length ? [] : checks.map((item) => item.value))
          }
        >
          {value.length === checks.length ? '全部收起' : '全部展开'}
        </button>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">可同时展开多项，收起后保留勾选记录。</p>
      <div className="mt-3 divide-y divide-border">
        {checks.map((item) => (
          <div key={item.value}>
            <h4>
              <AccordionTrigger accordion={accordion} value={item.value}>
                {item.label}
              </AccordionTrigger>
            </h4>
            <AccordionPanel accordion={accordion} value={item.value}>
              {item.tasks.map((task) => (
                <label
                  key={task}
                  className="flex cursor-pointer items-center gap-2 py-0.5 has-checked:line-through"
                >
                  <input type="checkbox" className="size-4 accent-primary" />
                  {task}
                </label>
              ))}
            </AccordionPanel>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AccordionExamples() {
  return (
    <section aria-labelledby="accordion-title" className="mt-9">
      <h2 id="accordion-title" className="mb-5 text-3xl font-semibold tracking-tight">
        Accordion
      </h2>
      <div className="grid items-start gap-5 md:grid-cols-2">
        <section className="panel p-4 sm:p-6" aria-labelledby="workspace-faq">
          <h3 id="workspace-faq" className="font-semibold">
            非受控 · 常见问题
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            上下键移动焦点，按 Enter 展开或收起。
          </p>
          <Accordion
            items={questions}
            defaultValue={['invite']}
            headingLevel={4}
            className="mt-3"
          />
        </section>
        <PublishChecklist />
      </div>
    </section>
  );
}
