# @kingne/ui-engine-react

UI Engine is a React 19 component library with accessible controls, date and time pickers, overlays, navigation, layouts and data visualization. Use the styled UI or build a custom view with the headless components and hooks. Includes ESM, TypeScript declarations and precompiled CSS.

## Install

```sh
npm install @kingne/ui-engine-react
```

Requires React 19 and React DOM 19. Import the stylesheet once in your app entry. It includes the Tailwind base reset. Add the dark class to your document root to enable the dark palette.

```tsx
'use client';

import '@kingne/ui-engine-react/styles.css';
import { Button, DatePicker } from '@kingne/ui-engine-react/ui';

export default function Booking() {
  return (
    <form>
      <DatePicker label="Visit date" name="visit" />
      <Button type="submit">Book</Button>
    </form>
  );
}
```

## Headless usage

```tsx
'use client';

import { useToggle } from '@kingne/ui-engine-react';

export function Favorite() {
  const { pressed, toggle } = useToggle();
  return <button type="button" aria-pressed={pressed} onClick={toggle}>Favorite</button>;
}
```

The root entry provides hooks, unstyled components and Portal. The /ui entry provides styled components, including layout primitives and feedback. Use stable initial values for server rendering and hydration. Controlled values are owned by the parent.

Related packages include [UI Engine Core](https://www.npmjs.com/package/@kingne/ui-engine-core) and [UI Engine DOM](https://www.npmjs.com/package/@kingne/ui-engine-dom).
