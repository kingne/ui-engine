import { renderToString } from 'react-dom/server';
import { CascadeSelect } from '../../registry/ui/cascade-select';

export function ServerCascadeSelect() {
  return (
    <CascadeSelect
      aria-label="Location"
      mode="tree"
      defaultValue={['east', 'a']}
      items={[
        {
          value: 'east',
          label: 'East',
          children: [
            { value: 'a', label: 'Alpha' },
            { value: 'b', label: 'Beta' },
          ],
        },
      ]}
    />
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerCascadeSelect />));
