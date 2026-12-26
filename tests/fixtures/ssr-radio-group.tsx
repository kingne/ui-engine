import { renderToString } from 'react-dom/server';
import { RadioGroup } from '../../registry/ui/radio-group';

export function ServerRadioGroup() {
  return (
    <form>
      <RadioGroup
        legend="Channels"
        name="channel"
        items={[
          { value: 'a', label: 'Alpha' },
          { value: 'c', label: 'Gamma' },
        ]}
        defaultValue="c"
      />
    </form>
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerRadioGroup />));
