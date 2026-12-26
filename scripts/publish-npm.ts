import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { env } from 'node:process';
import { packages, parseReleaseTag } from './prepare-release';

const registry = 'https://registry.npmjs.org/';

interface PackageMetadata {
  'dist-tags': Record<string, string>;
  versions: Record<string, { dist: { integrity: string } }>;
}

// A failed run may have published the first few packages. Never reuse a version
// with different contents or move an npm channel back to an older release.
export function needsPublish(
  name: string,
  tag: string,
  integrity: string,
  metadata: PackageMetadata,
) {
  const { version, channel } = parseReleaseTag(tag);
  const current = metadata['dist-tags'][channel];
  if (current && Bun.semver.order(version, current) < 0) {
    throw new Error(`${name}: ${channel} is already at ${current}`);
  }
  const existing = metadata.versions[version];
  if (!existing) return true;
  assert.equal(existing.dist.integrity, integrity, `${name}@${version} has different contents`);
  return false;
}

if (import.meta.main) {
  const [, , mode, tag = ''] = process.argv;
  assert(mode === '--dry-run' || mode === '--publish');
  const { version, channel } = parseReleaseTag(tag);
  if (mode === '--publish') {
    assert.equal(env.GITHUB_EVENT_NAME, 'push');
    assert.equal(env.GITHUB_REPOSITORY, 'kingne/ui-engine');
    assert.equal(env.GITHUB_REF, `refs/tags/${tag}`);
  }

  // Check all four archives and npm versions before the first write.
  const pending = [];
  for (const part of packages) {
    const name = `@kingne/ui-engine-${part}`;
    const path = `./dist/kingne-ui-engine-${part}-${version}.tgz`;
    const bytes = await Bun.file(path).bytes();
    const files = await new Bun.Archive(bytes).files();
    const manifest = files.get('package/package.json');
    assert(manifest, `Missing package.json in ${path}`);
    const pkg = await manifest.json();
    assert.equal(pkg.name, name);
    assert.equal(pkg.version, version);
    assert.equal(pkg.repository.url, 'git+https://github.com/kingne/ui-engine.git');
    assert.equal(pkg.publishConfig.access, 'public');
    assert(!pkg.private);
    if (part === 'react') {
      assert.equal(pkg.dependencies['@kingne/ui-engine-core'], version);
      assert.equal(pkg.dependencies['@kingne/ui-engine-dom'], version);
    }

    const response = await fetch(registry + name, { signal: AbortSignal.timeout(15000) });
    assert(response.ok, `Cannot check ${name} on npm (HTTP ${response.status})`);
    const integrity = `sha512-${createHash('sha512').update(bytes).digest('base64')}`;
    if (needsPublish(name, tag, integrity, await response.json())) pending.push(path);
    else console.log(`Already published with matching integrity: ${name}@${version}`);
  }

  for (const path of pending) {
    console.log(`${mode} ${path} (${channel})`);
    execFileSync(
      'npm',
      [
        'publish',
        path,
        '--registry',
        registry,
        '--access',
        'public',
        '--ignore-scripts',
        '--tag',
        channel,
        mode === '--publish' ? '--provenance' : '--dry-run',
      ],
      { stdio: 'inherit' },
    );
  }
}
