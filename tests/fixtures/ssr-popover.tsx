import { Portal, usePopover } from '@kingne/ui-engine-react';
import { renderToString } from 'react-dom/server';
import { Popover, PopoverContent, PopoverTrigger } from '../../registry/ui/popover';

export function ServerPopover() {
  const popover = usePopover({ defaultOpen: true });
  return (
    <>
      <Popover trigger="Inline" title="Details" />
      <PopoverTrigger popover={popover}>Portaled</PopoverTrigger>
      <Portal>
        <PopoverContent popover={popover} aria-label="Tags">
          Choose
        </PopoverContent>
      </Portal>
    </>
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerPopover />));
