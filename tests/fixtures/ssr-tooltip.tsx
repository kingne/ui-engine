import { Portal, useTooltip } from '@kingne/ui-engine-react';
import { renderToString } from 'react-dom/server';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../registry/ui/tooltip';

export function ServerTooltip() {
  const tooltip = useTooltip({ defaultOpen: true });
  return (
    <>
      <Tooltip trigger="Inline" defaultOpen>
        Info
      </Tooltip>
      <TooltipTrigger tooltip={tooltip}>Zoom</TooltipTrigger>
      <Portal>
        <TooltipContent tooltip={tooltip} data-ui-motion="none">
          Enlarge
        </TooltipContent>
      </Portal>
    </>
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerTooltip />));
