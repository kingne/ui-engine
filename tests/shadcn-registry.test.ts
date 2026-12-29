import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildRegistry } from '../apps/playground/registry';
import { entries, slug } from '../apps/playground/src/catalog';
import reactPackage from '../packages/react/package.json';
import registryPackage from '../registry/package.json';

const output = buildRegistry();

interface File {
  target: string;
  path: string;
  content: string;
  type: string;
}

function item(name: string) {
  const json = output.get(`r/${name}.json`);
  assert.ok(json, name);
  return JSON.parse(json) as { name: string; files: File[]; dependencies: string[] };
}

test('the public index exposes each document and matches its standalone manifest', () => {
  assert.equal(output.get('registry.json'), output.get('r/registry.json'));
  const index = JSON.parse(output.get('registry.json') ?? '{}');
  const names = new Set<string>();
  for (const entry of index.items) {
    assert(!names.has(entry.name));
    names.add(entry.name);
    const { files, name } = item(entry.name);
    assert.equal(name, entry.name);
    assert.deepEqual(
      files.map(({ target, path, type }) => ({ target, path, type })),
      entry.files,
    );
    for (const file of files) {
      assert.match(file.target, /^@ui\/ui-engine\//);
      assert.doesNotMatch(file.content, /workspace:|@kingne\/ui-engine-react\/ui|\/Users\//);
    }
  }
  for (const entry of entries) assert(names.has(slug(entry.name)), entry.name);
});

test('GitHub can install the same source files as the hosted registry without a build', () => {
  const github = JSON.parse(readFileSync('registry.json', 'utf8'));
  const hosted = JSON.parse(output.get('registry.json') ?? '{}');
  assert.deepEqual(github, hosted, 'Run bun run registry:sync after changing the registry');
  assert.equal(hosted.homepage, 'https://ui-engine.kingoldluck.chatgpt.site/');
  for (const entry of github.items) {
    for (const file of item(entry.name).files) {
      assert.equal(readFileSync(file.path, 'utf8'), file.content, `${entry.name}: ${file.path}`);
    }
  }
});

test('published setup commands register the hosted and pinned item templates', () => {
  const index = JSON.parse(output.get('r/registry.json') ?? '{}');
  const pinned = `https://cdn.jsdelivr.net/npm/${registryPackage.name}@${registryPackage.version}/`;
  for (const path of ['README.md', 'registry/README.md']) {
    const docs = readFileSync(path, 'utf8');
    for (const base of [index.homepage, pinned]) {
      const command = `npx shadcn@latest registry add @${index.name}=${base}r/{name}.json`;
      assert.ok(docs.includes(command), `${path} must include ${command}`);
    }
    assert.ok(docs.includes(`npx shadcn@latest add @${index.name}/button`), path);
  }
});

test('a single URL installs transitive imports, shared styles, and only required npm dependencies', () => {
  const range = item('date-time-range-picker');
  assert.deepEqual(range.dependencies, [`${reactPackage.name}@${reactPackage.version}`]);
  const files = new Map(range.files.map(({ target, content }) => [target, content]));
  assert.equal(files.size, range.files.length);
  assert(files.has('@ui/ui-engine/calendar.tsx'));
  assert(files.has('@ui/ui-engine/date-picker-styles.ts'));
  assert(files.has('@ui/ui-engine/animations.css.d.ts'));
  assert.equal(
    files.get('@ui/ui-engine/animations.css'),
    readFileSync('registry/styles/animations.css', 'utf8'),
  );
  assert.match(
    files.get('@ui/ui-engine/date-time-range-picker.tsx') ?? '',
    /^'use client';\s+import '\.\/animations\.css';/,
  );
  const portal = item('portal');
  assert.deepEqual(portal.dependencies, []);
  assert.equal(portal.files.length, 1);
  assert.equal(portal.files[0]?.content, readFileSync('packages/react/src/portal.tsx', 'utf8'));
  assert.deepEqual(item('skeleton').dependencies, []);
});

test('the optional indicator keeps JS helpers in the local ui-engine folder', () => {
  const { files } = item('animated-tabs-indicator');
  assert(files.some((file) => file.target === '@ui/ui-engine/animations/animate-element.ts'));
  assert(files.some((file) => file.content.includes("from './animations/bind-indicator-motion'")));
});
