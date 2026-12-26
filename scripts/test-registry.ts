import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { entries, slug } from '../apps/playground/src/catalog';
import { localExampleCode } from '../apps/playground/src/registry-example';
import reactPackage from '../packages/react/package.json';
import pkg from '../registry/package.json';

interface RegistryItem {
  name: string;
  dependencies?: string[];
  files: { target: string; content: string }[];
}

const root = resolve(import.meta.dir, '..');
const archive = Bun.file(join(root, 'dist', `kingne-ui-engine-registry-${pkg.version}.tgz`));
const files = await new Bun.Archive(await archive.bytes()).files();

async function readItem(name: string) {
  const file = files.get(`package/r/${name}.json`);
  assert(file, `Missing from npm archive: ${name}.json`);
  return JSON.parse(await file.text());
}

const { items }: { items: { name: string }[] } = await readItem('registry');
const names = new Set(items.map(({ name }) => name));
assert.equal(names.size, items.length, 'Duplicate registry item names');
const examples = new Map(entries.map((entry) => [slug(entry.name), localExampleCode(entry)]));
for (const name of examples.keys()) assert(names.has(name), `Missing registry item: ${name}`);

const cwd = await mkdtemp(join(tmpdir(), 'ui-engine-registry-'));
try {
  await symlink(join(root, 'node_modules'), join(cwd, 'node_modules'), 'junction');
  const shared = new Map<string, string>();
  for (const name of names) {
    assert.match(name, /^[\w-]+$/);
    const item: RegistryItem = await readItem(name);
    assert.equal(item.name, name);
    assert(item.files.length, `Empty registry item: ${name}`);
    const example = examples.get(name) ?? '';
    if (
      [example, ...item.files.map((file) => file.content)].some((code) =>
        code.includes('@kingne/ui-engine-react'),
      )
    ) {
      assert(
        item.dependencies?.includes(`${reactPackage.name}@${reactPackage.version}`),
        `Missing matching React package: ${name}`,
      );
    }

    // One isolated source tree per CLI install, sharing a single compiler invocation.
    const src = join(cwd, 'src', name);
    if (example) {
      assert(
        example.includes(`@/components/ui/ui-engine/${name}`),
        `Missing local import: ${name}`,
      );
      await Bun.write(join(src, 'example.tsx'), example.replaceAll('@/', `@/${name}/`));
    }
    const targets = new Set<string>();
    for (const { target, content } of item.files) {
      assert.match(target, /^@ui\/ui-engine\/(?:[\w-]+\/)*[\w-]+\.(tsx?|css(?:\.d\.ts)?)$/);
      assert(content.trim(), `${name}: empty ${target}`);
      assert(!targets.has(target), `${name}: duplicate ${target}`);
      targets.add(target);
      if (shared.has(target))
        assert.equal(shared.get(target), content, `${name}: conflicting ${target}`);
      shared.set(target, content);
      const file = join(src, target.replace('@ui/', 'components/ui/'));
      await Bun.write(file, content);
      if (content.includes("import './animations.css'")) {
        assert(
          item.files.some((other) => other.target === '@ui/ui-engine/animations.css'),
          name,
        );
      }
    }
  }
  await Bun.write(
    join(cwd, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'Bundler',
        jsx: 'react-jsx',
        paths: { '@/*': ['./src/*'] },
        types: ['react'],
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        noUncheckedSideEffectImports: true,
      },
      include: ['src'],
    }),
  );
  execFileSync(join(root, 'node_modules/.bin/tsc'), [], { cwd, stdio: 'inherit' });
  console.log(`Checked ${names.size} registry items and ${examples.size} local examples.`);
} finally {
  await rm(cwd, { recursive: true, force: true });
}
