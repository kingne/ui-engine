import type { TimeRange } from '@kingne/ui-engine-react';
import { Button, TimeRangePicker } from '@kingne/ui-engine-react/ui';
import { useState } from 'react';

function NightShift() {
  const [submitted, setSubmitted] = useState('');
  return (
    <form
      aria-labelledby="night-shift-title"
      className="panel min-w-0 p-4 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        const [start, end] = new FormData(event.currentTarget).getAll('shift').map(String);
        setSubmitted(
          start && end
            ? `已提交 ${start} 至 ${end < start ? '次日 ' : ''}${end}`
            : '未选择值班时段',
        );
      }}
      onReset={() => setSubmitted('')}
    >
      <h3 id="night-shift-title" className="font-semibold">
        非受控 · 夜间值班
      </h3>
      <p className="mt-2 mb-5 text-sm leading-6 text-muted-foreground">
        在 22:00 至次日 02:00 之间按 15 分钟排班。01:15 交接，班次不能包含这个时刻。
      </p>
      <TimeRangePicker
        label="值班时段"
        name="shift"
        defaultValue={['23:30', '00:45']}
        min="22:00"
        max="02:00"
        step={900}
        isTimeDisabled={(time) => time === '01:15'}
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
        {submitted || '表单会按开始、结束的顺序提交两个同名的时间值。'}
      </output>
    </form>
  );
}

function secondsSinceMidnight(time: string) {
  const [hours = 0, minutes = 0, seconds = 0] = time.split(':').map(Number);
  return hours * 3600 + minutes * 60 + seconds;
}

function BroadcastSlot() {
  const [range, setRange] = useState<TimeRange | null>(['08:30:15', '08:31:00']);
  const duration = range
    ? (secondsSinceMidnight(range[1]) - secondsSinceMidnight(range[0]) + 86400) % 86400
    : 0;
  return (
    <section aria-labelledby="broadcast-slot-title" className="panel min-w-0 p-4 sm:p-6">
      <h3 id="broadcast-slot-title" className="font-semibold">
        受控 · 定时播出
      </h3>
      <p className="mt-2 mb-5 text-sm leading-6 text-muted-foreground">
        左右键切换列，上下键调整数值，秒数每次变化 5 秒。按回车切换到结束时间，再按回车确认，Esc
        取消。
      </p>
      <TimeRangePicker
        label="播出时段"
        showSeconds
        step={5}
        value={range}
        onValueChange={setRange}
      />
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button size="sm" variant="outline" onClick={() => setRange(['23:59:30', '00:00:30'])}>
          午夜报时
        </Button>
        <Button size="sm" variant="ghost" disabled={!range} onClick={() => setRange(null)}>
          清空
        </Button>
      </div>
      <output className="mt-3 block text-sm text-muted-foreground tabular-nums">
        {range ? `播出时长为 ${duration} 秒` : '未设置播出时段'}
      </output>
    </section>
  );
}

export function TimeRangePickerExamples() {
  return (
    <section aria-labelledby="time-range-picker-title" className="mt-9">
      <h2 id="time-range-picker-title" className="mb-5 text-3xl font-semibold tracking-tight">
        TimeRangePicker
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <NightShift />
        <BroadcastSlot />
      </div>
    </section>
  );
}
