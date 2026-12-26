import assert from 'node:assert/strict';
import { DateTimePicker } from '@kingne/ui-engine-react/ui';
import { renderToString } from 'react-dom/server';

export function ServerDateTimePicker() {
  return (
    <form>
      <DateTimePicker
        label="Visit"
        name="visit"
        defaultOpen
        defaultValue="2028-02-29T23:55:30"
        step={15}
      />
    </form>
  );
}

if (import.meta.main) {
  assert.equal(typeof document, 'undefined');
  assert.equal(typeof window, 'undefined');
  process.stdout.write(renderToString(<ServerDateTimePicker />));
}
