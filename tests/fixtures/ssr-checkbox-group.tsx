import { renderToString } from 'react-dom/server';
import { CheckboxGroup } from '../../registry/ui/checkbox-group';

export function ServerCheckboxGroup() {
  return (
    <form>
      <CheckboxGroup
        legend="Channels"
        name="channel"
        selectAllLabel="All"
        items={[
          { value: 'a', label: 'Alpha' },
          { value: 'c', label: 'Gamma' },
        ]}
        defaultValue={['c']}
      />
    </form>
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerCheckboxGroup />));
