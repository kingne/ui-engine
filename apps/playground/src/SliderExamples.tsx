import { useField, useFieldState } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { Slider } from '../../../registry/ui/slider';

function SpeedForm() {
  const [speed, setSpeed] = useState(1);
  const [submitted, setSubmitted] = useState<string>();
  return (
    <form
      className="panel p-4 sm:p-6"
      aria-labelledby="speed-title"
      onSubmit={(event) => {
        event.preventDefault();
        const params = new URLSearchParams();
        for (const [key, value] of new FormData(event.currentTarget)) {
          params.append(key, String(value));
        }
        setSubmitted(params.toString());
      }}
      onReset={() => {
        setSpeed(1);
        setSubmitted(undefined);
      }}
    >
      <h3 id="speed-title" className="font-semibold">
        非受控 · 播放设置
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">每次调节 0.25 倍，禁用的音量不参与提交。</p>
      <div className="mt-5 flex items-center justify-between text-sm font-medium">
        <label htmlFor="play-speed">播放速度</label>
        <output htmlFor="play-speed" className="font-mono text-primary">
          {speed.toFixed(2)}×
        </output>
      </div>
      <Slider
        id="play-speed"
        name="speed"
        min={0.5}
        max={2}
        step={0.25}
        defaultValue={1}
        onValueChange={setSpeed}
      />
      <div className="flex justify-between text-xs text-muted-foreground" aria-hidden="true">
        <span>0.5×</span>
        <span>2×</span>
      </div>
      <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
        <label htmlFor="locked-volume" className="shrink-0">
          音量
        </label>
        <Slider id="locked-volume" name="volume" disabled defaultValue={60} />
        <span>60%</span>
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

function TypePreview() {
  const size = useFieldState(18);
  const value = useField(size);
  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="type-title">
      <h3 id="type-title" className="font-semibold">
        受控 · 字号预览
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">
        拖动滑块或用方向键调整字号，Home 和 End 直达两端。
      </p>
      <div className="mt-5 flex items-center justify-between text-sm font-medium">
        <label htmlFor="preview-size">正文字号</label>
        <output htmlFor="preview-size" className="font-mono text-primary">
          {value} px
        </output>
      </div>
      <Slider
        id="preview-size"
        value={value}
        min={12}
        max={32}
        step={2}
        onValueChange={(next) => size.set(next)}
        aria-valuetext={`${value} 像素`}
      />
      <div className="flex justify-between text-xs text-muted-foreground" aria-hidden="true">
        <span>12 px</span>
        <span>32 px</span>
      </div>
      <div className="mt-4 flex min-h-24 items-center justify-center rounded-lg bg-muted p-3 text-center">
        <p style={{ fontSize: value }}>山间明月，江上清风</p>
      </div>
      <button type="button" className="text-action mt-3" onClick={() => size.set(18)}>
        恢复默认字号
      </button>
    </section>
  );
}

export function SliderExamples() {
  return (
    <section aria-labelledby="slider-title" className="mt-9">
      <h2 id="slider-title" className="mb-5 text-3xl font-semibold tracking-tight">
        Slider
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <SpeedForm />
        <TypePreview />
      </div>
    </section>
  );
}
