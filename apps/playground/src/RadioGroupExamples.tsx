import { useRadioGroup } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { RadioGroup, RadioGroupItem, RadioGroupRoot } from '../../../registry/ui/radio-group';

const delivery = [
  { value: 'standard', label: '标准配送' },
  { value: 'same-day', label: '当日达（暂不可用）', disabled: true },
  { value: 'express', label: '加急配送' },
];

function DeliveryForm() {
  const [submitted, setSubmitted] = useState<string>();
  return (
    <form
      className="panel p-4 sm:p-6"
      aria-labelledby="radio-delivery"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(String(new FormData(event.currentTarget).get('delivery')));
      }}
      onReset={() => setSubmitted(undefined)}
    >
      <h3 id="radio-delivery" className="font-semibold">
        非受控 · 配送方式
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">方向键会跳过当日达。重置后恢复标准配送。</p>
      <RadioGroup
        legend="选择配送服务"
        name="delivery"
        items={delivery}
        defaultValue="standard"
        required
        className="mt-5"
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
        <output className="font-mono text-xs text-muted-foreground">{submitted}</output>
      </div>
    </form>
  );
}

const densities = [
  { value: 'compact', label: '紧凑', spacing: 'gap-0.5' },
  { value: 'regular', label: '标准', spacing: 'gap-1' },
  { value: 'spacious', label: '宽松', spacing: 'gap-1.5' },
];

function DensityPicker() {
  const [value, setValue] = useState<string | null>('regular');
  const group = useRadioGroup({
    items: densities,
    name: 'density',
    value,
    onValueChange: setValue,
  });
  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="radio-density">
      <h3 id="radio-density" className="font-semibold">
        受控 · 列表密度
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">
        清空后按 Shift + Tab 返回首项，按空格选中。
      </p>
      <RadioGroupRoot group={group} legend="选择行间距" className="mt-5">
        {densities.map((item) => (
          <label
            key={item.value}
            htmlFor={`density-${item.value}`}
            className="flex cursor-pointer items-center gap-3 has-checked:text-primary"
          >
            <RadioGroupItem id={`density-${item.value}`} group={group} value={item.value} />
            {item.label}
            <span
              aria-hidden="true"
              className={`ms-auto grid w-14 ${item.spacing} [&>span]:h-0.5 [&>span]:rounded-full [&>span]:bg-current`}
            >
              <span />
              <span />
              <span />
            </span>
          </label>
        ))}
      </RadioGroupRoot>
      <div className="mt-5 flex items-center gap-4">
        <button type="button" className="text-action py-2" onClick={() => setValue(null)}>
          清空选择
        </button>
        <output className="text-sm text-muted-foreground">
          {densities.find((item) => item.value === value)?.label ?? '未选择'}
        </output>
      </div>
    </section>
  );
}

export function RadioGroupExamples() {
  return (
    <section aria-labelledby="radio-group-title" className="mt-9">
      <h2 id="radio-group-title" className="mb-5 text-3xl font-semibold tracking-tight">
        RadioGroup
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <DeliveryForm />
        <DensityPicker />
      </div>
    </section>
  );
}
