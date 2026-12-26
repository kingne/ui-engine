# @kingne/ui-engine-registry

A [shadcn registry](https://ui.shadcn.com/docs/registry) of editable UI Engine components for React 19, React DOM 19 and Tailwind CSS v4. It includes forms, overlays, keyboard navigation, trees, tables, date and time pickers, and layout primitives.

## Add a component

Run these commands in your application. Skip `init` if it already has a shadcn `components.json`.

```sh
npx shadcn@latest init
npx shadcn@latest add https://cdn.jsdelivr.net/npm/@kingne/ui-engine-registry@0.0.2/r/button.json
```

```tsx
'use client';

import { Button } from '@/components/ui/ui-engine/button';

export function SaveButton() {
  return <Button type="submit">Save</Button>;
}
```

The CLI writes source files under `ui-engine/` inside your configured `aliases.ui` directory. Adjust the example import if you use a different alias. The files use your shadcn theme. Components with motion import their local stylesheet automatically. Where needed, the CLI installs [@kingne/ui-engine-react](https://www.npmjs.com/package/@kingne/ui-engine-react) for headless behavior and types.

## Search and install by name

Merge this entry into `components.json`.

```json
{
  "registries": {
    "@ui-engine": "https://cdn.jsdelivr.net/npm/@kingne/ui-engine-registry@0.0.2/r/{name}.json"
  }
}
```

```sh
npx shadcn@latest search @ui-engine -q date
npx shadcn@latest add @ui-engine/date-picker @ui-engine/checkbox-group
```

Browse the [registry index](https://cdn.jsdelivr.net/npm/@kingne/ui-engine-registry@0.0.2/r/registry.json). Each item includes its local dependencies. Review changes with `shadcn add --dry-run` before replacing customized files.
