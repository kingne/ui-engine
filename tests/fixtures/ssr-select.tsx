import { Portal, useSelect } from '@kingne/ui-engine-react';
import { renderToString } from 'react-dom/server';
import { Select, SelectContent, SelectOption, SelectTrigger } from '../../registry/ui/select';

const items = [
  { value: 'low', label: 'Low' },
  { value: 'high', label: 'High' },
];

export function ServerSelect() {
  const select = useSelect({ items, defaultValue: 'high', defaultOpen: true });
  return (
    <>
      <Select items={items} defaultValue="low" name="priority" aria-label="Inline" />
      <SelectTrigger select={select} aria-label="Portal" />
      <Portal>
        <SelectContent select={select} data-ui-motion="none">
          {items.map((item) => (
            <SelectOption key={item.value} select={select} value={item.value}>
              {item.label}
            </SelectOption>
          ))}
        </SelectContent>
      </Portal>
    </>
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerSelect />));
