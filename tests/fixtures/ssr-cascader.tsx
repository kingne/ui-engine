import { Cascader } from '@kingne/ui-engine-react/ui';
import { renderToString } from 'react-dom/server';

export function ServerCascader() {
  return (
    <Cascader
      label="Destination"
      defaultOpen
      defaultValue={['fr', 'paris']}
      items={[
        {
          value: 'fr',
          label: 'France',
          children: [
            { value: 'paris', label: 'Paris' },
            { value: 'lyon', label: 'Lyon' },
          ],
        },
      ]}
    />
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerCascader />));
