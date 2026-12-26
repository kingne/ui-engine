import { renderToString } from 'react-dom/server';
import { Accordion } from '../../registry/ui/accordion';

export function ServerAccordion() {
  return (
    <Accordion
      items={[
        { value: 'a b', label: 'First', content: 'One' },
        { value: 'a/b', label: 'Second', content: 'Two' },
      ]}
      defaultValue={['a/b']}
    />
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerAccordion />));
