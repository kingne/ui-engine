import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import { Calendar } from '../../registry/ui/calendar';
import { DatePicker } from '../../registry/ui/date-picker';

export function ServerCalendar() {
  return (
    <form>
      <Calendar today="2028-02-29" defaultValue="2028-02-28" />
      <Calendar id="local-calendar" />
      <DatePicker label="Arrival" name="arrival" defaultOpen defaultValue="2028-03-01" />
    </form>
  );
}

if (import.meta.main) {
  assert.equal(typeof document, 'undefined');
  assert.equal(typeof window, 'undefined');
  process.stdout.write(renderToString(<ServerCalendar />));
}
