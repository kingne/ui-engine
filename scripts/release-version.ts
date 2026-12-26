import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { packages, parseReleaseTag } from './prepare-release';

export function nextReleaseTag(current: string, bump: string) {
  const { version, channel } = parseReleaseTag(current);
  assert.equal(channel, 'latest', 'Expected a stable base version');
  const [major, minor, patch] = version.split('.').map(Number) as [number, number, number];
  let tag: string;
  switch (bump) {
    case 'patch':
      tag = `v${major}.${minor}.${patch + 1}`;
      break;
    case 'minor':
      tag = `v${major}.${minor + 1}.0`;
      break;
    case 'major':
      tag = `v${major + 1}.0.0`;
      break;
    default:
      throw new Error('Choose patch, minor or major');
  }
  parseReleaseTag(tag);
  return tag;
}

interface PlanOptions {
  cwd?: string;
  request?: (url: string, options: RequestInit) => Promise<Response>;
}

export async function planRelease(bump: string, sha: string, options: PlanOptions = {}) {
  const { cwd = process.cwd(), request = fetch } = options;
  const git = (...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  assert.equal(git('rev-parse', 'HEAD'), sha, 'Unexpected checkout');
  const current = git('tag', '--list', 'v*', '--sort=-version:refname')
    .split('\n')
    .find((tag) => /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(tag));
  assert(current, 'No stable version tag found');
  const next = nextReleaseTag(current, bump);
  git('merge-base', '--is-ancestor', `refs/tags/${current}`, sha);

  // A second click can land on either the tagged commit or its version-only sync.
  const change = git(
    'log',
    '--first-parent',
    '--invert-grep',
    '--grep=^chore: sync npm release v',
    '-1',
    '--format=%H',
    `refs/tags/${current}..${sha}`,
  );
  if (!change) return { current, next: undefined };

  for (const part of packages) {
    const dir = part === 'registry' ? part : `packages/${part}`;
    const pkg = JSON.parse(readFileSync(join(cwd, dir, 'package.json'), 'utf8'));
    const name = `@kingne/ui-engine-${part}`;
    assert.equal(pkg.name, name);
    assert.equal(`v${pkg.version}`, current, `${name}: main has not synchronized ${current}`);
    const res = await request(`https://registry.npmjs.org/${name}`, {
      signal: AbortSignal.timeout(15_000),
    });
    assert(res.ok, `Cannot check ${name} on npm (HTTP ${res.status})`);
    const metadata = await res.json();
    assert.equal(metadata.name, name);
    assert.equal(metadata['dist-tags'].latest, pkg.version, `${name}: npm and main disagree`);
    assert(!metadata.versions[next.slice(1)], `${name}@${next.slice(1)} already exists`);
  }
  return { current, next };
}

if (import.meta.main) {
  const { GITHUB_SHA, GITHUB_OUTPUT, GITHUB_STEP_SUMMARY } = process.env;
  assert(GITHUB_SHA && GITHUB_OUTPUT && GITHUB_STEP_SUMMARY);
  const { current, next } = await planRelease(process.argv[2] ?? '', GITHUB_SHA);
  const summary = next
    ? `${current} → ${next} at ${GITHUB_SHA}`
    : `No changes since ${current}. Skipping tag creation and publishing.`;
  console.log(summary);
  appendFileSync(GITHUB_STEP_SUMMARY, `${summary}\n`);
  if (next) appendFileSync(GITHUB_OUTPUT, `tag=${next}\n`);
}
