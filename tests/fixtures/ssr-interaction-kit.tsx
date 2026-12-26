import assert from 'node:assert/strict';
import { Carousel, ColorPicker, Resizable, ToggleGroup } from '@kingne/ui-engine-react/ui';
import { renderToString } from 'react-dom/server';

export function ServerInteractionKit() {
  return (
    <form>
      <Carousel label="Slides" slides={['Morning', 'Evening']} />
      <ToggleGroup
        label="Alignment"
        items={[
          { value: 'left', label: 'Left' },
          { value: 'right', label: 'Right' },
        ]}
        defaultValue="left"
      />
      <Resizable label="Sidebar" first="Files" second="Workspace" />
      <ColorPicker name="brand" aria-label="Brand" defaultValue="#AA33CC" />
    </form>
  );
}
if (import.meta.main) {
  assert.equal(typeof window, 'undefined');
  assert.equal(typeof document, 'undefined');
  process.stdout.write(renderToString(<ServerInteractionKit />));
}
