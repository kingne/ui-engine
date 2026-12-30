import { type Entry, exampleCode, slug } from './catalog';

// Named exports that share a file with the main component.
const owners: Record<string, string> = {
  CardContent: 'Card',
  CardFooter: 'Card',
  CardHeader: 'Card',
  CascadeSelectRoot: 'CascadeSelect',
  CheckboxGroupAll: 'CheckboxGroup',
  InputGroupAddon: 'InputGroup',
  ItemActions: 'Item',
  ItemContent: 'Item',
  ItemDescription: 'Item',
  ItemMedia: 'Item',
  ItemTitle: 'Item',
  KbdGroup: 'Kbd',
  useRowSelection: 'RowSelection',
};

function exampleImports(entry: Entry) {
  const local = new Map<string, string[]>();
  const hooks: string[] = [];
  const parts = (entry.parts ?? entry.name).split(', ').filter(Boolean);
  for (const name of entry.hooks?.split(', ') ?? []) {
    if (name === 'Portal' || name === 'useRowSelection') parts.push(name);
    else hooks.push(name);
  }
  for (const name of parts) {
    const file = slug(owners[name] ?? name);
    const names = local.get(file) ?? [];
    names.push(name);
    local.set(file, names);
  }
  return { local, hooks };
}

export function installNames(entry: Entry): string[] {
  const { local } = exampleImports(entry);
  return [...new Set([slug(entry.name), ...local.keys()])];
}

export function localExampleCode(entry: Entry): string {
  const { local, hooks } = exampleImports(entry);
  const imports: string[] = [];
  if (hooks.length) imports.push(`import { ${hooks.join(', ')} } from '@kingne/ui-engine-react';`);
  for (const [file, names] of local) {
    imports.push(`import { ${names.join(', ')} } from '@/components/ui/ui-engine/${file}';`);
  }
  return exampleCode(entry, imports);
}
