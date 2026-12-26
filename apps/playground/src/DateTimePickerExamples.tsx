import { Button, DateTimePicker } from '@kingne/ui-engine-react/ui';
import { useState } from 'react';

function MuseumVisit() {
  const [submitted, setSubmitted] = useState('');
  return (
    <form
      aria-labelledby="museum-visit-title"
      className="panel min-w-0 p-4 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        const appointment = new FormData(event.currentTarget).get('appointment');
        setSubmitted(appointment ? `已提交 ${appointment}` : '未选择预约时间');
      }}
      onReset={() => setSubmitted('')}
    >
      <h3 id="museum-visit-title" className="font-semibold">
        非受控 · 展馆预约
      </h3>
      <p className="mt-2 mb-5 text-sm leading-6 text-muted-foreground">
        开馆日 09:00 至 17:00 每 15 分钟开放一场。2 月 27 日闭馆，2 月 29 日 10:15 场已约满。
      </p>
      <DateTimePicker
        label="预约时间"
        name="appointment"
        defaultValue="2028-02-28T10:00"
        min="2028-02-21"
        max="2028-03-03"
        minTime="09:00"
        maxTime="17:00"
        step={900}
        isDateDisabled={(day) => day === '2028-02-27'}
        isTimeDisabled={(time, day) => day === '2028-02-29' && time === '10:15'}
        onValueChange={() => setSubmitted('')}
      />
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button type="submit" size="sm">
          查看提交值
        </Button>
        <Button type="reset" size="sm" variant="outline">
          重置
        </Button>
      </div>
      <output className="mt-3 block text-sm text-muted-foreground tabular-nums">
        {submitted || '表单提交本地日期和时间，日期与时间之间用 T 分隔。'}
      </output>
    </form>
  );
}

function ScheduledPost() {
  const [publishAt, setPublishAt] = useState('2028-02-29T08:30:15');
  return (
    <section aria-labelledby="scheduled-post-title" className="panel min-w-0 p-4 sm:p-6">
      <h3 id="scheduled-post-title" className="font-semibold">
        受控 · 定时发布
      </h3>
      <p className="mt-2 mb-5 text-sm leading-6 text-muted-foreground">
        用方向键选日期，按回车进入时间列。秒数每次调整 5 秒，再按回车确认或按 Esc 取消。
      </p>
      <DateTimePicker
        label="发布时间"
        value={publishAt}
        onValueChange={setPublishAt}
        showSeconds
        step={5}
      />
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button size="sm" variant="outline" onClick={() => setPublishAt('2028-03-01T09:00:00')}>
          3 月 1 日 09:00
        </Button>
        <Button size="sm" variant="ghost" disabled={!publishAt} onClick={() => setPublishAt('')}>
          清空
        </Button>
      </div>
      <output className="mt-3 block text-sm text-muted-foreground tabular-nums">
        {publishAt ? `计划于 ${publishAt.replace('T', ' ')} 发布` : '未设置发布时间'}
      </output>
    </section>
  );
}

export function DateTimePickerExamples() {
  return (
    <section aria-labelledby="date-time-picker-title" className="mt-9">
      <h2 id="date-time-picker-title" className="mb-5 text-3xl font-semibold tracking-tight">
        DateTimePicker
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <MuseumVisit />
        <ScheduledPost />
      </div>
    </section>
  );
}
