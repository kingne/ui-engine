import { useTagsInput } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { TagsInput, TagsInputField, TagsInputItem } from '../../../registry/ui/tags-input';

function ArticleTags() {
  const [submitted, setSubmitted] = useState<string>();
  return (
    <form
      aria-labelledby="article-tags-title"
      className="panel min-w-0 p-4 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(new FormData(event.currentTarget).getAll('tag').join('、') || '无标签');
      }}
      onReset={() => setSubmitted(undefined)}
    >
      <h3 id="article-tags-title" className="font-semibold">
        非受控 · 文章标签
      </h3>
      <p id="article-tags-help" className="mt-2 text-sm text-muted-foreground">
        按回车或逗号添加，也可以粘贴多行内容。
      </p>
      <TagsInput
        className="mt-5"
        aria-label="文章标签"
        aria-describedby="article-tags-help"
        name="tag"
        defaultValue={['界面设计', '交互']}
        placeholder="输入标签"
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
      </div>
      <output className="mt-3 block text-sm text-muted-foreground [overflow-wrap:anywhere]">
        {submitted && `已提交 · ${submitted}`}
      </output>
    </form>
  );
}

const suggestions = ['React', 'TypeScript', 'CSS', '无障碍', '动画'];

function WatchList() {
  const [value, setValue] = useState(['React', 'CSS']);
  const tags = useTagsInput({ value, onValueChange: setValue });
  return (
    <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="watch-title">
      <h3 id="watch-title" className="font-semibold">
        受控组合 · 关注关键词
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">
        输入关键词或从下方推荐词中添加，自动去重。
      </p>
      <div className="mt-5 flex gap-2">
        <TagsInputField
          tags={tags}
          aria-label="关注关键词"
          placeholder="输入关键词"
          className="flex-1"
        />
        <button
          type="button"
          className="text-action px-2"
          disabled={!tags.draft.trim()}
          onClick={() => {
            tags.commit();
            tags.inputRef.current?.focus();
          }}
        >
          添加
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {suggestions
          .filter((word) => !value.includes(word))
          .map((word) => (
            <button
              type="button"
              key={word}
              className="cursor-pointer rounded-md border border-border px-2 py-1 text-xs hover:bg-muted"
              onClick={() => {
                tags.add(word);
                tags.inputRef.current?.focus();
              }}
            >
              + {word}
            </button>
          ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <output className="text-sm text-muted-foreground">已关注 {value.length} 项</output>
        {tags.value.map((tag) => (
          <TagsInputItem key={tag} tags={tags} value={tag} />
        ))}
        <button
          type="button"
          className="text-action ml-auto"
          disabled={!value.length}
          onClick={tags.clear}
        >
          清空
        </button>
      </div>
    </section>
  );
}

export function TagsInputExamples() {
  return (
    <section aria-labelledby="tags-input-title" className="mt-9">
      <h2 id="tags-input-title" className="mb-5 text-3xl font-semibold tracking-tight">
        TagsInput
      </h2>
      <div className="grid gap-5 lg:grid-cols-2">
        <ArticleTags />
        <WatchList />
      </div>
    </section>
  );
}
