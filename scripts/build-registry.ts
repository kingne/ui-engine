import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { buildRegistry } from '../apps/playground/registry';

const root = join(import.meta.dir, '..');
const dist = join(root, 'dist');
await mkdir(dist, { recursive: true });
const files = buildRegistry();
const staging = await mkdtemp(join(dist, '.registry-'));
try {
  for (const [name, content] of files) await Bun.write(join(staging, name), content);
  for (const name of ['package.json', 'README.md']) {
    await Bun.write(join(staging, name), Bun.file(join(root, 'registry', name)));
  }
  execFileSync('bun', ['pm', 'pack', '--ignore-scripts', '--quiet', '--destination', dist], {
    cwd: staging,
    stdio: 'inherit',
  });
  // Replace only generated files so renamed items cannot leak into the next release.
  const output = join(dist, 'registry');
  await rm(output, { recursive: true, force: true });
  await rename(staging, output);
  console.log(`Wrote ${files.size} JSON files to ${output}`);
} finally {
  await rm(staging, { recursive: true, force: true });
}
