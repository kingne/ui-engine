# @kingne/ui-engine-dom

Positioning and element observation for [UI Engine](https://www.npmjs.com/package/@kingne/ui-engine-react). ESM with TypeScript declarations. No React dependency.

```sh
npm install @kingne/ui-engine-dom
```

```ts
import { trackPosition } from '@kingne/ui-engine-dom';

function attach(trigger: HTMLElement, panel: HTMLElement) {
  panel.style.position = 'fixed';
  return trackPosition(trigger, panel, { side: 'bottom', align: 'start', offset: 8 });
}
```

Call attach after mounting the elements in the same document. Call the returned cleanup function when the panel is removed. Use computePosition for pure coordinate calculations.
