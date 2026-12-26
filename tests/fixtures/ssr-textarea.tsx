import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import { Textarea } from '../../registry/ui/textarea';

export function ServerTextarea() {
  return (
    <form>
      <label htmlFor="notes">Notes</label>
      <Textarea
        id="notes"
        name="notes"
        rows={4}
        defaultValue={'\n初稿\r\n<第二行> & 文本'}
        clearable
      />
      <Textarea aria-label="Reply" name="reply" value="" onValueChange={() => {}} />
    </form>
  );
}

if (import.meta.main) {
  assert.equal(typeof window, 'undefined');
  assert.equal(typeof document, 'undefined');
  process.stdout.write(renderToString(<ServerTextarea />));
}
