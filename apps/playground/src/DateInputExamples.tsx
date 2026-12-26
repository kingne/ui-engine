import { useField, useFieldState } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { DateInput } from '../../../registry/ui/date-input';

function WorkshopForm() {
  const [submitted, setSubmitted] = useState('');
  return (
    <form
      className="panel p-4 sm:p-6"
      aria-labelledby="workshop-title"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(String(new FormData(event.currentTarget).get('workshop')));
      }}
      onReset={() => setSubmitted('')}
    >
      <h3 id="workshop-title" className="font-semibold">
        非受控 · 工作坊预约
      </h3>
      <p id="workshop-hint" className="mt-2 text-sm text-muted-foreground">
        2027 年 3 月每周三开放预约，可选 5 个场次。
      </p>
      <label htmlFor="workshop-date" className="mt-5 mb-2 block text-sm font-medium">
        预约日期
      </label>
      <DateInput
        id="workshop-date"
        name="workshop"
        aria-describedby="workshop-hint"
        className="w-full"
        min="2027-03-03"
        max="2027-03-31"
        step={7}
        defaultValue="2027-03-10"
        required
        onValueChange={() => setSubmitted('')}
      />
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
        >
          查看提交值
        </button>
        <button type="reset" className="text-action">
          重置
        </button>
        <output htmlFor="workshop-date" className="font-mono text-sm text-muted-foreground">
          {submitted}
        </output>
      </div>
    </form>
  );
}

function TripDates() {
  const start = useFieldState('2027-03-15');
  const end = useFieldState('2027-03-18');
  const from = useField(start);
  const to = useField(end);
  // Both ISO calendar dates refer to midnight UTC, including across daylight-saving changes.
  const nights = from && to ? (Date.parse(to) - Date.parse(from)) / 86_400_000 : null;
  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="trip-title">
      <h3 id="trip-title" className="font-semibold">
        受控 · 差旅日期
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">选择出发日期后，返程日期从当天开始可选。</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label htmlFor="trip-start" className="min-w-0 text-sm font-medium">
          出发日期
          <DateInput
            id="trip-start"
            className="mt-2 w-full"
            value={from}
            onValueChange={(next) => start.set(next)}
          />
        </label>
        <label htmlFor="trip-end" className="min-w-0 text-sm font-medium">
          返程日期
          <DateInput
            id="trip-end"
            className="mt-2 w-full"
            min={from || '0001-01-01'}
            value={to}
            onValueChange={(next) => end.set(next)}
            aria-describedby="trip-duration"
          />
        </label>
      </div>
      <output
        id="trip-duration"
        htmlFor="trip-start trip-end"
        className="mt-5 block rounded-lg bg-muted px-3 py-2 text-sm tabular-nums"
      >
        {nights === null
          ? '请补全出发和返程日期'
          : nights < 0
            ? '返程日期不能早于出发日期'
            : `行程共 ${nights + 1} 天 ${nights} 晚`}
      </output>
    </section>
  );
}

export function DateInputExamples() {
  return (
    <section aria-labelledby="date-input-title" className="mt-9">
      <h2 id="date-input-title" className="mb-5 text-3xl font-semibold tracking-tight">
        DateInput
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <WorkshopForm />
        <TripDates />
      </div>
    </section>
  );
}
