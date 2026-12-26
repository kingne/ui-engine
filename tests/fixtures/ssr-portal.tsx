import { Portal } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { renderToString } from 'react-dom/server';

export function ServerPortal() {
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  return (
    <main>
      <span>Inline</span>
      <Portal>
        <strong id="portal-body">Body</strong>
      </Portal>
      <Portal container={target}>
        <strong>Custom</strong>
      </Portal>
      <div ref={setTarget} />
    </main>
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerPortal />));
