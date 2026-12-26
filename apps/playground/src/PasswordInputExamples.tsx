import { useField, useFieldState, usePasswordInput } from '@kingne/ui-engine-react';
import { useState } from 'react';
import {
  PasswordInput,
  PasswordInputField,
  PasswordInputToggle,
} from '../../../registry/ui/password-input';

function PasswordForm() {
  const [submitted, setSubmitted] = useState(false);
  return (
    <form
      className="panel p-4 sm:p-6"
      aria-labelledby="password-form-title"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(new FormData(event.currentTarget).has('password'));
      }}
      onReset={() => setSubmitted(false)}
    >
      <h3 id="password-form-title" className="font-semibold">
        非受控 · 表单校验
      </h3>
      <p id="password-hint" className="mt-2 text-sm text-muted-foreground">
        仅在本页演示，请使用虚构的测试密码。
      </p>
      <label htmlFor="form-password" className="mt-5 mb-2 block text-sm font-medium">
        新密码（至少 8 位）
      </label>
      <PasswordInput
        id="form-password"
        name="password"
        aria-describedby="password-hint"
        autoComplete="new-password"
        placeholder="输入测试密码"
        minLength={8}
        required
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
        <output className="text-sm text-primary">{submitted && '已通过校验'}</output>
      </div>
    </form>
  );
}

function CustomPassword() {
  const field = useFieldState('');
  const value = useField(field);
  const password = usePasswordInput({
    id: 'custom-password',
    value,
    onValueChange: (next) => field.set(next),
  });
  return (
    <form
      className="panel p-4 sm:p-6"
      aria-labelledby="custom-password-title"
      onSubmit={(event) => event.preventDefault()}
    >
      <h3 id="custom-password-title" className="font-semibold">
        受控 · 自由组合
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">
        显隐按钮放在标签旁，输入时实时检查两项要求。
      </p>
      <div className="mt-3 mb-1 flex items-center justify-between">
        <label htmlFor="custom-password" className="text-sm font-medium">
          设置密码
        </label>
        <PasswordInputToggle password={password}>
          <svg
            aria-hidden="true"
            className="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {password.visible && <path d="M3 3L21 21" />}
          </svg>
          {password.visible ? '隐藏' : '显示'}
        </PasswordInputToggle>
      </div>
      <PasswordInputField
        password={password}
        className="w-full"
        autoComplete="new-password"
        aria-describedby="password-rules"
        placeholder="例如 demo2026"
      />
      <ul id="password-rules" className="mt-5 flex flex-wrap gap-2 text-xs">
        {[
          { label: '至少 8 位', met: value.length >= 8 },
          { label: '包含数字', met: /[0-9]/.test(value) },
        ].map(({ label, met }) => (
          <li
            key={label}
            className={`rounded-full px-3 py-1.5 ${met ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}
          >
            <span className="sr-only">{met ? '已满足' : '未满足'}</span>
            <span aria-hidden="true">{met ? '✓' : '○'} </span>
            {label}
          </li>
        ))}
      </ul>
    </form>
  );
}

export function PasswordInputExamples() {
  return (
    <section aria-labelledby="password-input-title" className="mt-9">
      <h2 id="password-input-title" className="mb-5 text-3xl font-semibold tracking-tight">
        PasswordInput
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <PasswordForm />
        <CustomPassword />
      </div>
    </section>
  );
}
