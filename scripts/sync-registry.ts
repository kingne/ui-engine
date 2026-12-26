import { join } from 'node:path';
import { buildRegistry } from '../apps/playground/registry';

// The GitHub provider reads each file from Git at the requested ref.
// Only commit the index, without duplicating the file contents in JSON.
const index = buildRegistry().get('registry.json');
if (!index) throw new Error('Registry index was not generated');
const registry = JSON.parse(index);
registry.homepage = 'https://ui-engine.kingoldluck.chatgpt.site/';
await Bun.write(
  join(import.meta.dir, '../registry.json'),
  `${JSON.stringify(registry, null, 2)}\n`,
);
console.log(`Synced ${registry.items.length} GitHub registry items.`);
