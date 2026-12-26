import { Button, TimePicker } from '@kingne/ui-engine-react/ui';
import { useState } from 'react';

function NightShuttle() {
  const [submitted, setSubmitted] = useState('');
  return (
    <form
      aria-labelledby="night-shuttle-title"
      className="panel min-w-0 p-4 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        const departure = new FormData(event.currentTarget).get('departure');
        setSubmitted(departure ? `提交时间为 ${departure}` : '未选择发车时间');
      }}
      onReset={() => setSubmitted('')}
    >
      <h3 id="night-shuttle-title" className="font-semibold">
        非受控 · 夜间接驳车
      </h3>
      <p className="mt-2 mb-5 text-sm leading-6 text-muted-foreground">
        22:00 至次日 02:00 每 15 分钟发车，00:00 和 00:15 两班停运。
      </p>
      <TimePicker
        label="发车时间"
        name="departure"
        min="22:00"
        max="02:00"
        step={900}
        defaultValue="23:30"
        isTimeDisabled={(time) => time < '00:30'}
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
        {submitted || '选择班次并确认后，可查看表单提交的时间。'}
      </output>
    </form>
  );
}

function BroadcastSchedule() {
  const [time, setTime] = useState('08:30:15');
  return (
    <section aria-labelledby="broadcast-schedule-title" className="panel min-w-0 p-4 sm:p-6">
      <h3 id="broadcast-schedule-title" className="font-semibold">
        受控 · 定时播出
      </h3>
      <p className="mt-2 mb-5 text-sm leading-6 text-muted-foreground">
        秒数每次调整 5 秒。左右键切换列，上下键调整时间，回车确认，Esc 取消。
      </p>
      <TimePicker label="播出时间" showSeconds step={5} value={time} onValueChange={setTime} />
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button size="sm" variant="outline" onClick={() => setTime('09:00:00')}>
          设为 09:00 整
        </Button>
        <Button size="sm" variant="ghost" disabled={!time} onClick={() => setTime('')}>
          清空
        </Button>
      </div>
      <output className="mt-3 block text-sm text-muted-foreground tabular-nums">
        {time ? `每天 ${time} 播出` : '未设置播出时间'}
      </output>
    </section>
  );
}

export function TimePickerExamples() {
  return (
    <section aria-labelledby="time-picker-title" className="mt-9">
      <h2 id="time-picker-title" className="mb-5 text-3xl font-semibold tracking-tight">
        TimePicker
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <NightShuttle />
        <BroadcastSchedule />
      </div>
    </section>
  );
}
