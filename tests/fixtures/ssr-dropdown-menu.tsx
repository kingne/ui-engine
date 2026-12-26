import { Portal, useDropdownMenu } from '@kingne/ui-engine-react';
import { renderToString } from 'react-dom/server';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../registry/ui/dropdown-menu';

const items = [
  { value: 'edit', label: 'Edit', disabled: true },
  { value: 'copy', label: 'Copy' },
];

export function ServerDropdownMenu() {
  const menu = useDropdownMenu({ items, defaultOpen: true });
  return (
    <>
      <DropdownMenu trigger="Inline" items={items} />
      <DropdownMenuTrigger menu={menu}>More</DropdownMenuTrigger>
      <Portal>
        <DropdownMenuContent menu={menu} data-ui-motion="none">
          {items.map((item) => (
            <DropdownMenuItem key={item.value} menu={menu} value={item.value}>
              {item.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </Portal>
    </>
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerDropdownMenu />));
