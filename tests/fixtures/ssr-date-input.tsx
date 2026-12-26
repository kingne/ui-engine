import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import { DateInput } from '../../registry/ui/date-input';

export function ServerDateInput() {
  return (
    <form>
      <label htmlFor="arrival">Arrival</label>
      <DateInput id="arrival" name="arrival" min="2028-02-01" defaultValue="2028-02-29" />
      <DateInput
        aria-label="Departure"
        name="departure"
        value=""
        onValueChange={() => {}}
        data-ui-motion="none"
      />
    </form>
  );
}

if (import.meta.main) {
  assert.equal(typeof window, 'undefined');
  assert.equal(typeof document, 'undefined');
  process.stdout.write(renderToString(<ServerDateInput />));
}
