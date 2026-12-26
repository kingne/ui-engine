import type { DateTimeRange } from '@kingne/ui-engine-react';
import { Button, DateTimeRangePicker } from '@kingne/ui-engine-react/ui';
import { useState } from 'react';

function NightMaintenance() {
  const [submitted, setSubmitted] = useState('');
  return (
    <form
      aria-labelledby="night-maintenance-title"
      className="panel min-w-0 p-4 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        const times = new FormData(event.currentTarget).getAll('maintenance');
        setSubmitted(times.join(' 至 ') || '未选择维护时段');
      }}
      onReset={() => setSubmitted('')}
    >
      <h3 id="night-maintenance-title" className="font-semibold">
        非受控 · 夜间维护
      </h3>
      <p className="mt-2 mb-5 text-sm leading-6 text-muted-foreground">
        按 15 分钟安排维护。2 月 27 日全天和 3 月 1 日 01:15 需要备份，维护时段不能包含这些时间。
      </p>
      <DateTimeRangePicker
        label="维护时段"
        name="maintenance"
        defaultValue={['2028-02-29T23:30', '2028-03-01T00:45']}
        min="2028-02-26"
        max="2028-03-03"
        step={900}
        isDateDisabled={(day) => day === '2028-02-27'}
        isTimeDisabled={(time, day) => day === '2028-03-01' && time === '01:15'}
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
        {submitted || '表单依次提交开始和结束的本地日期时间。'}
      </output>
    </form>
  );
}

function LiveSchedule() {
  const [range, setRange] = useState<DateTimeRange | null>([
    '2028-03-01T08:30:15',
    '2028-03-01T09:00:00',
  ]);
  return (
    <section aria-labelledby="live-schedule-title" className="panel min-w-0 p-4 sm:p-6">
      <h3 id="live-schedule-title" className="font-semibold">
        受控 · 直播排期
      </h3>
      <p className="mt-2 mb-5 text-sm leading-6 text-muted-foreground">
        用方向键调整日期和时间，秒数每次变化 5 秒。按回车进入下一步，在结束时间列按回车确认，按 Esc
        取消。
      </p>
      <DateTimeRangePicker
        label="直播时段"
        value={range}
        onValueChange={setRange}
        showSeconds
        step={5}
      />
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button
          size="sm"
          variant="outline"
          onClick={() => setRange(['2028-03-01T20:00:00', '2028-03-01T20:30:00'])}
        >
          切换到晚场
        </Button>
        <Button size="sm" variant="ghost" disabled={!range} onClick={() => setRange(null)}>
          清空
        </Button>
      </div>
      <output className="mt-3 block text-sm text-muted-foreground tabular-nums">
        {range
          ? `计划于 ${range[0].replace('T', ' ')} 开播，${range[1].replace('T', ' ')} 结束。`
          : '未安排直播'}
      </output>
    </section>
  );
}

export function DateTimeRangePickerExamples() {
  return (
    <section aria-labelledby="date-time-range-picker-title" className="mt-9">
      <h2
        id="date-time-range-picker-title"
        className="mb-5 text-2xl font-semibold tracking-tight sm:text-3xl"
      >
        DateTimeRangePicker
      </h2>
      <div className="grid gap-5 xl:grid-cols-2">
        <NightMaintenance />
        <LiveSchedule />
      </div>
    </section>
  );
}
