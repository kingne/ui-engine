import { Transfer } from '@kingne/ui-engine-react/ui';
import { renderToString } from 'react-dom/server';

export function ServerTransfer() {
  return (
    <Transfer
      aria-label="Members"
      items={[
        { value: 'a', label: 'Alex' },
        { value: 'b', label: 'Blair', disabled: true },
        { value: 'c', label: 'Chris' },
      ]}
      defaultValue={['c']}
    />
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerTransfer />));
