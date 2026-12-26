import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

export const packages = ['core', 'dom', 'react', 'registry'] as const;

export function assertReleaseContext(tag: string, env: NodeJS.ProcessEnv = process.env) {
  assert.equal(env.GITHUB_REPOSITORY, 'kingne/ui-engine');
  assert.equal(env.GITHUB_REF, `refs/tags/${tag}`);
  if (env.GITHUB_EVENT_NAME === 'push') return;
  assert.equal(env.GITHUB_EVENT_NAME, 'workflow_dispatch');
  assert.equal(env.GITHUB_ACTOR, 'github-actions[bot]');
  assert(env.GITHUB_SHA && env.RELEASE_SHA === env.GITHUB_SHA, 'Unexpected release commit');
}

export function parseReleaseTag(tag: string) {
  const match = /^v(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/.exec(tag);
  assert(match && tag.length <= 257, 'Expected vX.Y.Z or vX.Y.Z-<prerelease>');
  const numbers = match.slice(1, 4);
  assert(
    numbers.every((part) => Number.isSafeInteger(Number(part))),
    'Invalid version number',
  );
  const prerelease = match[4];
  for (const part of [...numbers, ...(prerelease?.split('.') ?? [])]) {
    assert(!/^0\d+$/.test(part), 'Numeric version identifiers cannot have leading zeros');
  }
  return { version: tag.slice(1), channel: prerelease ? 'next' : 'latest' };
}

if (import.meta.main) {
  const { version, channel } = parseReleaseTag(process.argv[2] ?? '');
  const syncMain = process.argv[3] === '--sync-main';
  if (syncMain) assert.equal(channel, 'latest', 'Only stable releases can update main');
  process.chdir(`${import.meta.dir}/..`);
  const manifests = packages.map((name) => {
    const path = name === 'registry' ? 'registry/package.json' : `packages/${name}/package.json`;
    const pkg = JSON.parse(readFileSync(path, 'utf8'));
    assert.equal(pkg.name, `@kingne/ui-engine-${name}`);
    if (syncMain && Bun.semver.order(pkg.version, version) > 0) {
      throw new Error(`Refusing to downgrade ${pkg.name} from ${pkg.version} to ${version}`);
    }
    return { path, pkg };
  });
  for (const { path, pkg } of manifests) {
    pkg.version = version;
    writeFileSync(path, `${JSON.stringify(pkg, null, 2)}\n`);
  }

  const core = 'packages/core/src/index.ts';
  const source = readFileSync(core, 'utf8');
  assert.match(source, /^export const CORE_VERSION = '[^']+';/m);
  writeFileSync(
    core,
    source.replace(
      /^export const CORE_VERSION = '[^']+';/m,
      `export const CORE_VERSION = '${version}';`,
    ),
  );
  for (const path of ['README.md', 'registry/README.md']) {
    const doc = readFileSync(path, 'utf8')
      .replace(
        /@kingne\/ui-engine-registry@[^/\s]+\/r\//g,
        `@kingne/ui-engine-registry@${version}/r/`,
      )
      .replace(
        /(kingne-ui-engine-(?:core|dom|react)-)[\w.-]+\.tgz/g,
        (_, prefix) => `${prefix}${version}.tgz`,
      );
    writeFileSync(path, doc);
  }
  // Bun 1.3.6 retains old workspace versions on a version-only change.
  // Keep the resolved dependency graph and package checksums untouched.
  const lock = readFileSync('bun.lock', 'utf8').replace(
    /("name": "@kingne\/ui-engine-(?:core|dom|react)",\s*"version": ")[^"]+"/g,
    (_, prefix) => `${prefix}${version}"`,
  );
  const { workspaces } = Bun.JSONC.parse(lock) as {
    workspaces: Record<string, { version: string }>;
  };
  for (const name of ['core', 'dom', 'react']) {
    assert.equal(workspaces[`packages/${name}`]?.version, version);
  }
  writeFileSync('bun.lock', lock);
  execFileSync('bun', ['run', 'registry:sync'], { stdio: 'inherit' });
}
