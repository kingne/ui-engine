import { useField, useFieldState } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { Switch } from '../../../registry/ui/switch';

export function SwitchExamples() {
  const reminders = useFieldState(false);
  const checked = useField(reminders);
  const [submitted, setSubmitted] = useState<string | null>(null);

  return (
    <section aria-labelledby="switch-title" className="mt-9">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="switch-title" className="text-3xl font-semibold tracking-tight">
          Switch
        </h2>
        <p className="text-sm text-muted-foreground">
          <kbd>Tab</kbd> 聚焦 <kbd className="ml-2">Space</kbd> 切换
        </p>
      </div>
      <form
        className="panel divide-y divide-border"
        onReset={() => setSubmitted(null)}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const params = new URLSearchParams();
          for (const [name, value] of data) params.append(name, String(value));
          setSubmitted(params.toString());
        }}
      >
        <div className="example headings" aria-hidden="true">
          <span>通知偏好</span>
          <span>交互示例</span>
          <code>checked</code>
        </div>
        <div className="example">
          <div>
            <label htmlFor="digest" className="text-sm font-semibold">
              每周摘要
            </label>
            <p className="mt-1 text-sm text-muted-foreground" id="digest-detail">
              非受控，重置时恢复默认开启
            </p>
          </div>
          <Switch
            id="digest"
            className="justify-self-center"
            name="digest"
            value="weekly"
            defaultChecked
            aria-describedby="digest-detail"
          />
          <code aria-hidden="true" className="value" />
        </div>
        <div className="example">
          <div>
            <label htmlFor="reminders" className="text-sm font-semibold">
              日程提醒
            </label>
            <p className="mt-1 text-sm text-muted-foreground" id="reminders-detail">
              受控，重置时保留 Field 的值
            </p>
          </div>
          <Switch
            id="reminders"
            className="justify-self-center"
            name="reminders"
            checked={checked}
            onCheckedChange={(next) => reminders.set(next)}
            aria-describedby="reminders-detail"
          />
          <code aria-hidden="true" className="value" />
        </div>
        <div className="example">
          <div>
            <label htmlFor="security" className="text-sm font-semibold">
              安全提醒
            </label>
            <p className="mt-1 text-sm text-muted-foreground" id="security-detail">
              禁用，不参与表单提交
            </p>
          </div>
          <Switch
            id="security"
            className="justify-self-center"
            name="security"
            defaultChecked
            disabled
            aria-describedby="security-detail"
          />
          <code aria-hidden="true" className="value" />
        </div>
        <div className="flex flex-wrap items-center gap-4 px-4 py-4 sm:px-6">
          <button
            type="submit"
            className="h-9 cursor-pointer rounded-lg bg-foreground px-4 text-sm text-background"
          >
            查看提交值
          </button>
          <button type="reset" className="text-action">
            重置表单
          </button>
          <output className="text-sm text-muted-foreground sm:ml-auto">
            {submitted === null ? '仅提交已开启且可用的开关' : <code>{submitted || '空表单'}</code>}
          </output>
        </div>
      </form>
    </section>
  );
}
