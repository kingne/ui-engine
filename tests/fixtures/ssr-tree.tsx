import { renderToString } from 'react-dom/server';
import { Tree } from '../../registry/ui/tree';

export function ServerTree() {
  return (
    <Tree
      aria-label="Permissions"
      multiple
      items={[
        {
          value: 'docs',
          label: 'Documents',
          children: [
            { value: 'read', label: 'Read' },
            { value: 'write', label: 'Write' },
            { value: 'delete', label: 'Delete', disabled: true },
          ],
        },
        { value: 'users', label: 'Team', children: [{ value: 'invite', label: 'Invite' }] },
      ]}
      defaultExpanded={['docs']}
      defaultValue={['read']}
    />
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerTree />));
