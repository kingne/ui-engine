import { useField, useFieldState } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { NumberInput } from '../../../registry/ui/number-input';
import { Slider } from '../../../registry/ui/slider';

function PrintForm() {
  const [submitted, setSubmitted] = useState<string>();
  return (
    <form
      className="panel p-4 sm:p-6"
      aria-labelledby="print-title"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSubmitted(`copies=${data.get('copies')}`);
      }}
      onReset={() => setSubmitted(undefined)}
    >
      <h3 id="print-title" className="font-semibold">
        非受控 · 打印份数
      </h3>
      <p className="mt-2 text-sm text-muted-foreground" id="copies-hint">
        每次可打印 1 到 99 份。试试清空或输入小数后提交。
      </p>
      <div className="mt-5 flex items-center justify-between gap-3 text-sm">
        <label htmlFor="copies" className="font-medium">
          打印份数
        </label>
        <NumberInput
          id="copies"
          name="copies"
          aria-describedby="copies-hint"
          min={1}
          max={99}
          required
          defaultValue={3}
          className="w-24"
        />
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 text-sm text-muted-foreground">
        <label htmlFor="extra-copies">额外样张（不可用）</label>
        <NumberInput id="extra-copies" name="extra" disabled defaultValue={0} className="w-24" />
      </div>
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
        <output className="font-mono text-xs text-muted-foreground">{submitted}</output>
      </div>
    </form>
  );
}

function OpacityEditor() {
  const opacity = useFieldState<number | null>(75);
  const value = useField(opacity);
  const step = 0.5;
  const bounded = Math.min(100, Math.max(0, value ?? 100));
  const preview = Math.round(bounded / step) * step;
  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="opacity-title">
      <h3 id="opacity-title" className="font-semibold">
        受控 · 图层不透明度
      </h3>
      <p className="mt-2 text-sm text-muted-foreground" id="opacity-hint">
        输入框和滑块共用一个 Field。清空时按 100% 预览。
      </p>
      <div className="mt-5 flex items-center gap-3">
        <Slider
          aria-label="调整不透明度"
          min={0}
          max={100}
          step={step}
          value={preview}
          aria-valuetext={`${preview}%`}
          onValueChange={(next) => opacity.set(next)}
        />
        <NumberInput
          aria-label="不透明度百分比"
          aria-describedby="opacity-hint"
          min={0}
          max={100}
          step={step}
          placeholder="100"
          value={value}
          onValueChange={(next) => opacity.set(next)}
          className="w-24 shrink-0"
        />
        <span className="text-sm text-muted-foreground">%</span>
      </div>
      <div
        className="mt-4 flex h-24 items-center justify-center overflow-hidden rounded-lg bg-muted"
        aria-hidden="true"
      >
        <div className="size-16 rounded-full bg-amber-400" />
        <div
          className="-ms-6 size-16 rounded-full bg-indigo-600"
          style={{ opacity: preview / 100 }}
        />
      </div>
    </section>
  );
}

export function NumberInputExamples() {
  return (
    <section aria-labelledby="number-input-title" className="mt-9">
      <h2 id="number-input-title" className="mb-5 text-3xl font-semibold tracking-tight">
        NumberInput
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <PrintForm />
        <OpacityEditor />
      </div>
    </section>
  );
}
