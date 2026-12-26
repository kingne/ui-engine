import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import { TextInput } from '../../registry/ui/text-input';

export function ServerTextInput() {
  return (
    <form>
      <label htmlFor="title">Title</label>
      <TextInput id="title" name="title" defaultValue="初稿" clearable clearLabel="Clear title" />
      <TextInput aria-label="Author" name="author" value="" onValueChange={() => {}} />
    </form>
  );
}

if (import.meta.main) {
  assert.equal(typeof window, 'undefined');
  assert.equal(typeof document, 'undefined');
  process.stdout.write(renderToString(<ServerTextInput />));
}
