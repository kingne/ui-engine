import { useField, useFieldState } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { Textarea } from '../../../registry/ui/textarea';

function FeedbackForm() {
  const [submitted, setSubmitted] = useState<string>();
  return (
    <form
      className="panel p-4 sm:p-6"
      aria-labelledby="feedback-title"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(String(new FormData(event.currentTarget).get('feedback')));
      }}
      onReset={() => setSubmitted(undefined)}
    >
      <h3 id="feedback-title" className="font-semibold">
        非受控 · 意见反馈
      </h3>
      <p id="feedback-hint" className="mt-2 text-sm text-muted-foreground">
        按 Enter 换行，提交后可查看保留换行的原文。
      </p>
      <label htmlFor="feedback" className="mt-5 block text-sm font-medium">
        反馈内容（必填）
      </label>
      <Textarea
        id="feedback"
        name="feedback"
        aria-describedby="feedback-hint"
        className="mt-2"
        rows={4}
        required
        maxLength={300}
        placeholder="请描述遇到的问题…"
        defaultValue={'希望增加深色模式。\n夜间阅读会更舒适。'}
      />
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
        >
          查看提交值
        </button>
        <button type="reset" className="text-action">
          重置
        </button>
      </div>
      {submitted !== undefined && (
        <output className="mt-4 block rounded-lg bg-muted p-3 text-sm whitespace-pre-wrap wrap-anywhere">
          {submitted}
        </output>
      )}
    </form>
  );
}

function NoteEditor() {
  const note = useFieldState('整理会议纪要\n确认下次评审时间');
  const value = useField(note);
  const limit = 120;
  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="notes-title">
      <h3 id="notes-title" className="font-semibold">
        受控 · 随手记
      </h3>
      <p id="notes-hint" className="mt-2 text-sm text-muted-foreground">
        中文输入时，选定候选词后才更新行数和长度。
      </p>
      <div className="mt-5 flex items-center justify-between gap-2">
        <label htmlFor="notes" className="text-sm font-medium">
          笔记内容
        </label>
        <output htmlFor="notes" className="text-xs tabular-nums text-muted-foreground">
          {value ? value.split('\n').length : 0} 行 · {value.length} / {limit}
        </output>
      </div>
      <div className="mt-2 grid gap-4">
        <Textarea
          id="notes"
          aria-describedby="notes-hint"
          rows={4}
          maxLength={limit}
          value={value}
          onValueChange={(next) => note.set(next)}
          placeholder="写点什么…"
          clearable
          clearLabel="清空笔记"
          clearClassName="justify-self-end"
        />
      </div>
    </section>
  );
}

export function TextareaExamples() {
  return (
    <section aria-labelledby="textarea-title" className="mt-9">
      <h2 id="textarea-title" className="mb-5 text-3xl font-semibold tracking-tight">
        Textarea
      </h2>
      <div className="grid items-start gap-5 md:grid-cols-2">
        <FeedbackForm />
        <NoteEditor />
      </div>
    </section>
  );
}
