import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import { OtpInput } from '../../registry/ui/otp-input';

export function ServerOtpInput() {
  return (
    <form>
      <OtpInput name="code" aria-label="Code" defaultValue="０１２-345" required />
      <OtpInput
        aria-label="Pickup"
        length={4}
        value="07"
        onValueChange={() => {}}
        data-ui-motion="none"
      />
    </form>
  );
}

if (import.meta.main) {
  assert.equal(typeof window, 'undefined');
  assert.equal(typeof document, 'undefined');
  process.stdout.write(renderToString(<ServerOtpInput />));
}
