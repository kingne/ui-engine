import { TreeSelect } from '@kingne/ui-engine-react/ui';
import { renderToString } from 'react-dom/server';

export function ServerTreeSelect() {
  return (
    <TreeSelect
      label="Directory"
      defaultOpen
      defaultExpanded={['docs']}
      defaultValue="guide"
      items={[
        {
          value: 'docs',
          label: 'Documents',
          children: [
            { value: 'guide', label: 'Guide' },
            { value: 'api', label: 'Reference' },
          ],
        },
      ]}
    />
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerTreeSelect />));
