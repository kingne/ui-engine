import type { DateRange } from '@kingne/ui-engine-react';
import { Button, DateRangePicker } from '@kingne/ui-engine-react/ui';
import { useState } from 'react';

function VenueBooking() {
  const [submitted, setSubmitted] = useState('');
  return (
    <form
      className="panel min-w-0 p-4 sm:p-6"
      aria-labelledby="venue-booking-title"
      onSubmit={(event) => {
        event.preventDefault();
        const dates = new FormData(event.currentTarget).getAll('booking');
        setSubmitted(dates.join(' 至 ') || '未选择档期');
      }}
      onReset={() => setSubmitted('')}
    >
      <h3 id="venue-booking-title" className="font-semibold">
        非受控 · 场地预订
      </h3>
      <p className="mt-2 mb-5 text-sm leading-6 text-muted-foreground">
        可预订 2028 年 2 月至 3 月的场地。2 月 14 日闭馆，预订范围不能包含这一天。
      </p>
      <DateRangePicker
        label="场地档期"
        name="booking"
        defaultValue={['2028-02-22', '2028-02-26']}
        min="2028-02-01"
        max="2028-03-31"
        isDateDisabled={(day) => day === '2028-02-14'}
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
        {submitted || '表单会提交两个同名的日期值。'}
      </output>
    </form>
  );
}

function ReportPeriod() {
  const [range, setRange] = useState<DateRange | null>(['2028-02-23', '2028-02-29']);
  const days = range ? (Date.parse(range[1]) - Date.parse(range[0])) / 86_400_000 + 1 : 0;

  return (
    <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="report-period-title">
      <h3 id="report-period-title" className="font-semibold">
        受控 · 报表周期
      </h3>
      <p className="mt-2 mb-5 text-sm leading-6 text-muted-foreground">
        试试快捷范围「整个二月」，也可以用方向键移动焦点，按两次回车分别确定起止日期。
      </p>
      <DateRangePicker
        label="报表周期"
        value={range}
        onValueChange={setRange}
        defaultMonth="2028-02"
        min="2028-01-01"
        max="2028-03-31"
        weekStartsOn={1}
        shortcuts={[
          { label: '整个二月', value: ['2028-02-01', '2028-02-29'] },
          { label: '跨月一周', value: ['2028-02-28', '2028-03-05'] },
          { label: '第一季度', value: ['2028-01-01', '2028-03-31'] },
        ]}
      />
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <span className="text-sm tabular-nums" aria-live="polite">
          {range ? `统计周期共 ${days} 天` : '未选择统计周期'}
        </span>
        <Button size="sm" variant="ghost" disabled={!range} onClick={() => setRange(null)}>
          清空周期
        </Button>
      </div>
    </section>
  );
}

export function DateRangePickerExamples() {
  return (
    <section aria-labelledby="date-range-picker-title" className="mt-9">
      <h2 id="date-range-picker-title" className="mb-5 text-3xl font-semibold tracking-tight">
        DateRangePicker
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <VenueBooking />
        <ReportPeriod />
      </div>
    </section>
  );
}
