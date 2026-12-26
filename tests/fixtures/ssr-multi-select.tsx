import assert from 'node:assert/strict';
import { Portal, useMultiSelect } from '@kingne/ui-engine-react';
import { renderToString } from 'react-dom/server';
import {
  MultiSelect,
  MultiSelectContent,
  MultiSelectTrigger,
} from '../../registry/ui/multi-select';

const items = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

export function ServerMultiSelect() {
  const multiSelect = useMultiSelect({
    items,
    defaultValue: ['a'],
    name: 'tags',
    defaultOpen: true,
  });
  return (
    <form>
      <MultiSelect items={items} defaultValue={['a', 'b']} aria-label="Inline" />
      <MultiSelectTrigger multiSelect={multiSelect} aria-label="Tags" />
      <Portal>
        <MultiSelectContent multiSelect={multiSelect} aria-label="Tags" data-ui-motion="none" />
      </Portal>
    </form>
  );
}

if (import.meta.main) {
  assert.equal(typeof window, 'undefined');
  assert.equal(typeof document, 'undefined');
  process.stdout.write(renderToString(<ServerMultiSelect />));
}
