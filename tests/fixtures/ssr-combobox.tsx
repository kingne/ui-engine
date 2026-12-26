import { Portal, useCombobox } from '@kingne/ui-engine-react';
import { renderToString } from 'react-dom/server';
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxOption,
} from '../../registry/ui/combobox';

const items = [
  { value: 'low', label: 'Low' },
  { value: 'high', label: 'High' },
];

export function ServerCombobox() {
  const combobox = useCombobox({ items, defaultValue: 'high', defaultOpen: true });
  return (
    <>
      <Combobox items={items} defaultValue="low" name="priority" aria-label="Inline" />
      <ComboboxInput combobox={combobox} aria-label="Portal" />
      <Portal>
        <ComboboxContent combobox={combobox} data-ui-motion="none">
          {combobox.filteredItems.map((item) => (
            <ComboboxOption key={item.value} combobox={combobox} value={item.value}>
              {item.label}
            </ComboboxOption>
          ))}
        </ComboboxContent>
      </Portal>
    </>
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerCombobox />));
