import assert from 'node:assert/strict';
import { TimeRangePicker } from '@kingne/ui-engine-react/ui';
import { renderToString } from 'react-dom/server';

export function ServerTimeRangePicker() {
  return (
    <form>
      <TimeRangePicker
        label="Shift"
        name="shift"
        defaultOpen
        defaultValue={['23:55:30', '00:15:45']}
        step={15}
      />
    </form>
  );
}

if (import.meta.main) {
  assert.equal(typeof document, 'undefined');
  assert.equal(typeof window, 'undefined');
  process.stdout.write(renderToString(<ServerTimeRangePicker />));
}
