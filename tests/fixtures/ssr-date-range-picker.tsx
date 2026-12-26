import assert from 'node:assert/strict';
import { DateRangePicker } from '@kingne/ui-engine-react/ui';
import { renderToString } from 'react-dom/server';

export function ServerDateRangePicker() {
  return (
    <form>
      <DateRangePicker
        label="Stay"
        name="stay"
        defaultOpen
        defaultValue={['2028-02-27', '2028-02-29']}
      />
    </form>
  );
}

if (import.meta.main) {
  assert.equal(typeof document, 'undefined');
  assert.equal(typeof window, 'undefined');
  process.stdout.write(renderToString(<ServerDateRangePicker />));
}
