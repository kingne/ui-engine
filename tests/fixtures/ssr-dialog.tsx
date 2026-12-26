import { renderToString } from 'react-dom/server';
import { Dialog } from '../../registry/ui/dialog';

export function ServerDialog() {
  return (
    <Dialog trigger="Open" title="Project" defaultOpen>
      Details
    </Dialog>
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerDialog />));
