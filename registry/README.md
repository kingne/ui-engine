# @kingne/ui-engine-registry

A [shadcn registry](https://ui.shadcn.com/docs/registry) of editable UI Engine components for React 19, React DOM 19 and Tailwind CSS v4. It includes forms, overlays, keyboard navigation, trees, tables, date and time pickers, and layout primitives.

## Register UI Engine and add a component

In your application, run `npx shadcn@latest init` if you don't already have a `components.json`. [Register the namespace](https://ui.shadcn.com/docs/registry/getting-started) once per project. Keep the literal `{name}` placeholder in the URL.

```sh
npx shadcn@latest registry add @ui-engine=https://ui-engine.kingoldluck.chatgpt.site/r/{name}.json
```

Add components by name whenever you need them.

```sh
npx shadcn@latest add @ui-engine/button
```

```tsx
'use client';

import { Button } from '@/components/ui/ui-engine/button';

export function SaveButton() {
  return <Button type="submit">Save</Button>;
}
```

The CLI writes source files under `ui-engine/` inside your configured `aliases.ui` directory. Adjust the example import if you use a different alias. The files use your shadcn theme. Components with motion import their local stylesheet automatically. Where needed, the CLI installs [@kingne/ui-engine-react](https://www.npmjs.com/package/@kingne/ui-engine-react) for headless behavior and types.

## Browse and add multiple components

```sh
npx shadcn@latest list @ui-engine
npx shadcn@latest search @ui-engine --query date
npx shadcn@latest view @ui-engine/date-picker
npx shadcn@latest add @ui-engine/date-picker @ui-engine/checkbox-group
```

Each [registry item](https://ui-engine.kingoldluck.chatgpt.site/r/registry.json) includes its local dependencies. Review changes with `shadcn add --dry-run` before replacing customized files.

## Pin this release

The website tracks the latest deployment. To register the version in this package, use the jsDelivr template when setting up a project.

```sh
npx shadcn@latest registry add @ui-engine=https://cdn.jsdelivr.net/npm/@kingne/ui-engine-registry@0.0.6/r/{name}.json
```

The CLI skips an existing namespace. To switch sources or upgrade a pinned version, update just the `@ui-engine` entry in `components.json` and keep your other settings.

```json
{
  "registries": {
    "@ui-engine": "https://cdn.jsdelivr.net/npm/@kingne/ui-engine-registry@0.0.6/r/{name}.json"
  }
}
```

## Install without registration

Choose a direct URL from the [pinned index](https://cdn.jsdelivr.net/npm/@kingne/ui-engine-registry@0.0.6/r/registry.json) or a GitHub path.

```sh
npx shadcn@latest add https://cdn.jsdelivr.net/npm/@kingne/ui-engine-registry@0.0.6/r/button.json
npx shadcn@latest add kingne/ui-engine/dialog
```
