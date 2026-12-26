import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import { PasswordInput } from '../../registry/ui/password-input';

export function ServerPasswordInput() {
  return (
    <form>
      <PasswordInput aria-label="New password" name="password" autoComplete="new-password" />
      <PasswordInput aria-label="Repeat" value="" onValueChange={() => {}} data-ui-motion="none" />
    </form>
  );
}

if (import.meta.main) {
  assert.equal(typeof window, 'undefined');
  assert.equal(typeof document, 'undefined');
  process.stdout.write(renderToString(<ServerPasswordInput />));
}
