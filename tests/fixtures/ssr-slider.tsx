import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import { Slider } from '../../registry/ui/slider';

export function ServerSlider() {
  return (
    <form>
      <label htmlFor="speed">Speed</label>
      <Slider id="speed" name="speed" min={0.5} max={2} step={0.25} defaultValue={1.2} />
      <Slider aria-label="Volume" name="volume" value={0} onValueChange={() => {}} />
    </form>
  );
}

if (import.meta.main) {
  assert.equal(typeof window, 'undefined');
  assert.equal(typeof document, 'undefined');
  process.stdout.write(renderToString(<ServerSlider />));
}
