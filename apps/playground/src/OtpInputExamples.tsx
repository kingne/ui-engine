import { useField, useFieldState } from '@kingne/ui-engine-react';
import { useRef, useState } from 'react';
import { OtpInput } from '../../../registry/ui/otp-input';

function CodeForm() {
  const [submitted, setSubmitted] = useState(false);
  return (
    <form
      className="panel p-4 sm:p-6"
      aria-labelledby="otp-form-title"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(new FormData(event.currentTarget).has('code'));
      }}
      onReset={() => setSubmitted(false)}
    >
      <h3 id="otp-form-title" className="font-semibold">
        非受控 · 表单校验
      </h3>
      <p className="mt-2 text-sm text-muted-foreground" id="otp-hint">
        试试粘贴 <code className="font-medium text-foreground">012-345</code>，自动去掉分隔符。
      </p>
      <label htmlFor="otp-code" className="mt-5 mb-2 block text-sm font-medium">
        6 位验证码
      </label>
      <OtpInput
        id="otp-code"
        name="code"
        required
        aria-describedby="otp-hint"
        onValueChange={() => setSubmitted(false)}
      />
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
        >
          模拟提交
        </button>
        <button type="reset" className="text-action">
          重置
        </button>
        <output className="text-sm text-primary">{submitted && '格式正确'}</output>
      </div>
    </form>
  );
}

function PickupCode() {
  const code = useFieldState('');
  const value = useField(code);
  const ref = useRef<HTMLInputElement>(null);
  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="pickup-title">
      <h3 id="pickup-title" className="font-semibold">
        受控 · 取件码
      </h3>
      <p className="mt-2 text-sm text-muted-foreground" id="pickup-hint">
        选中数字即可替换，清空后可重新输入。
      </p>
      <label htmlFor="pickup-code" className="mt-5 mb-2 block text-sm font-medium">
        4 位取件码
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <OtpInput
          id="pickup-code"
          length={4}
          autoComplete="off"
          aria-describedby="pickup-hint"
          ref={ref}
          value={value}
          onValueChange={(next) => code.set(next)}
        />
        <button
          type="button"
          className="text-action disabled:opacity-50"
          disabled={!value}
          onClick={() => {
            code.set('');
            ref.current?.focus();
          }}
        >
          清空
        </button>
      </div>
      <output
        htmlFor="pickup-code"
        className="mt-5 flex items-center gap-3 text-sm text-muted-foreground"
      >
        <span aria-hidden="true" className="flex gap-1">
          {[1, 2, 3, 4].map((position) => (
            <span
              key={position}
              className={`h-1.5 w-7 rounded-full ${position <= value.length ? 'bg-primary' : 'bg-border'}`}
            />
          ))}
        </span>
        {value.length === 4 ? '已填满' : `已填 ${value.length} / 4 位`}
      </output>
    </section>
  );
}

export function OtpInputExamples() {
  return (
    <section aria-labelledby="otp-title" className="mt-9">
      <h2 id="otp-title" className="mb-5 text-3xl font-semibold tracking-tight">
        OtpInput
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <CodeForm />
        <PickupCode />
      </div>
    </section>
  );
}
