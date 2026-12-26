import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import { TagsInput } from '../../registry/ui/tags-input';

export function ServerTagsInput() {
  return (
    <form>
      <TagsInput name="tag" aria-label="Tags" defaultValue={['设计', '开发']} />
      <TagsInput
        name="locked"
        aria-label="Locked"
        value={['CSS']}
        readOnly
        onValueChange={() => {}}
        data-ui-motion="none"
      />
    </form>
  );
}

if (import.meta.main) {
  assert.equal(typeof window, 'undefined');
  assert.equal(typeof document, 'undefined');
  process.stdout.write(renderToString(<ServerTagsInput />));
}
