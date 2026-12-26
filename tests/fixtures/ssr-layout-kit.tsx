import { renderToString } from 'react-dom/server';
import { layoutDemos } from '../../apps/playground/src/LayoutDemos';
import { layoutEntries } from '../../apps/playground/src/layoutCatalog';

export function ServerLayoutKit() {
  return (
    <>
      {layoutEntries.map(({ name }) => {
        const Demo = layoutDemos[name];
        if (!Demo) throw new Error(`Missing layout demo for ${name}`);
        return <Demo key={name} />;
      })}
    </>
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerLayoutKit />));
