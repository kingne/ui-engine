import assert from 'node:assert/strict';
import { TimePicker } from '@kingne/ui-engine-react/ui';
import { renderToString } from 'react-dom/server';

export function ServerTimePicker() {
  return (
    <form>
      <TimePicker
        label="Departure"
        name="departure"
        defaultOpen
        defaultValue="07:45:20"
        showSeconds
      />
    </form>
  );
}

if (import.meta.main) {
  assert.equal(typeof document, 'undefined');
  assert.equal(typeof window, 'undefined');
  process.stdout.write(renderToString(<ServerTimePicker />));
}
