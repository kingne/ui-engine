import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import { NumberInput } from '../../registry/ui/number-input';

export function ServerNumberInput() {
  return (
    <form>
      <label htmlFor="weight">Weight</label>
      <NumberInput id="weight" name="weight" defaultValue={0} step={0.25} />
      <NumberInput aria-label="Extra" name="extra" value={null} onValueChange={() => {}} />
    </form>
  );
}

if (import.meta.main) {
  assert.equal(typeof window, 'undefined');
  assert.equal(typeof document, 'undefined');
  process.stdout.write(renderToString(<ServerNumberInput />));
}
