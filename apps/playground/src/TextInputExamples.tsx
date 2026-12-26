import { useField, useFieldState } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { TextInput } from '../../../registry/ui/text-input';

function UsernameForm() {
  const [submitted, setSubmitted] = useState<string>();
  return (
    <form
      className="panel p-4 sm:p-6"
      aria-labelledby="username-title"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(String(new FormData(event.currentTarget).get('username')));
      }}
      onReset={() => setSubmitted(undefined)}
    >
      <h3 id="username-title" className="font-semibold">
        非受控 · 用户名
      </h3>
      <p className="mt-2 text-sm text-muted-foreground" id="username-hint">
        以小写字母开头，只能包含小写字母、数字和下划线。
      </p>
      <label htmlFor="username" className="mt-5 block text-sm font-medium">
        用户名（3 至 16 位）
      </label>
      <div className="mt-2 flex items-center gap-2">
        <TextInput
          id="username"
          name="username"
          aria-describedby="username-hint"
          autoComplete="off"
          spellCheck={false}
          required
          minLength={3}
          maxLength={16}
          pattern="[a-z][a-z0-9_]{2,15}"
          defaultValue="studio_01"
          placeholder="输入用户名"
          clearable
          clearLabel="清空用户名"
          className="flex-1"
        />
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

function ChineseTitle() {
  const title = useFieldState('');
  const value = useField(title);
  const [changes, setChanges] = useState(0);
  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="chinese-title">
      <h3 id="chinese-title" className="font-semibold">
        受控 · 中文输入
      </h3>
      <p id="chinese-hint" className="mt-2 text-sm text-muted-foreground">
        使用拼音输入，选定候选词后再更新下方预览。
      </p>
      <label htmlFor="document-title" className="mt-5 block text-sm font-medium">
        文档标题
      </label>
      <div className="mt-2 flex items-center gap-2">
        <TextInput
          id="document-title"
          aria-describedby="chinese-hint"
          placeholder="试试输入「你好」"
          value={value}
          onValueChange={(next) => {
            title.set(next);
            setChanges((count) => count + 1);
          }}
          clearable
          clearLabel="清空标题"
          className="flex-1"
        />
      </div>
      <div className="mt-5 flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2 text-sm">
        <output className="min-w-0 truncate" htmlFor="document-title">
          {value || '未命名文档'}
        </output>
        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
          更新 {changes} 次
        </span>
      </div>
    </section>
  );
}

export function TextInputExamples() {
  return (
    <section aria-labelledby="text-input-title" className="mt-9">
      <h2 id="text-input-title" className="mb-5 text-3xl font-semibold tracking-tight">
        TextInput
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <UsernameForm />
        <ChineseTitle />
      </div>
    </section>
  );
}
