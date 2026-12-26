import { afterAll, test } from 'bun:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createGitHubRelease } from '../scripts/github-release';

const cwd = mkdtempSync(join(tmpdir(), 'ui-engine-release-'));
afterAll(() => rmSync(cwd, { recursive: true, force: true }));
const git = (...args: string[]) =>
  execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    env: { PATH: process.env.PATH, HOME: cwd, GIT_CONFIG_NOSYSTEM: '1' },
  }).trim();
git('init', '-q', '-b', 'main');
git('config', 'user.name', 'Release test');
git('config', 'user.email', 'release@example.invalid');
git('commit', '--allow-empty', '-qm', 'Initial version');
git('tag', 'v1.0.0');
const first = git('rev-parse', 'HEAD');
git('commit', '--allow-empty', '-qm', 'chore: sync npm release v1.0.0');
git('commit', '--allow-empty', '-qm', 'Add keyboard support');
git('tag', 'v1.1.0-rc.1');
git('commit', '--allow-empty', '-qm', 'Fix focus on close');
const tag = 'v1.1.0';
git('tag', '-a', tag, '-m', 'UI Engine');
const sha = git('rev-parse', 'HEAD');
git('commit', '--allow-empty', '-qm', 'Later work on main');
const url = `https://github.com/kingne/ui-engine/releases/tag/${tag}`;

test('a stable tag gets GitHub notes and direct commits since the previous stable tag once', () => {
  const creates: string[][] = [];
  function gh(...args: string[]) {
    if (args[0] === 'api') {
      assert.ok(args.includes('--paginate'));
      assert.match(args.at(-1) ?? '', /\.tag_name == "v1\.1\.0"/);
      return creates.length ? url : '';
    }
    creates.push(args);
    return url;
  }
  assert.equal(createGitHubRelease(tag, sha, { cwd, gh }), url);
  assert.equal(createGitHubRelease(tag, sha, { cwd, gh }), url);
  assert.equal(creates.length, 1);
  const args = creates[0] ?? [];
  assert.deepEqual(args.slice(0, 3), ['release', 'create', tag]);
  assert.ok(args.includes('--verify-tag'));
  assert.ok(args.includes('--generate-notes'));
  assert.equal(args[args.indexOf('--notes-start-tag') + 1], 'v1.0.0');
  const notes = args[args.indexOf('--notes') + 1] ?? '';
  assert.match(notes, /Add keyboard support/);
  assert.match(notes, /Fix focus on close/);
  assert.match(notes, /ui-engine-registry@1\.1\.0/);
  assert.doesNotMatch(notes, /Initial version|sync npm release|Later work/);
});

test('first stable release uses the initial history without a previous tag', () => {
  const gh = (...args: string[]) => {
    if (args[0] === 'api') return '';
    assert.ok(!args.includes('--notes-start-tag'));
    assert.match(args.at(-1) ?? '', /Initial version/);
    return 'created';
  };
  assert.equal(createGitHubRelease('v1.0.0', first, { cwd, gh }), 'created');
});

test('an existing draft or a failed lookup never triggers a write', () => {
  for (const draft of [true, false]) {
    const calls: string[] = [];
    const gh = (command: string) => {
      calls.push(command);
      if (draft) return 'existing draft';
      throw new Error('HTTP 403');
    };
    if (draft) assert.equal(createGitHubRelease(tag, sha, { cwd, gh }), 'existing draft');
    else assert.throws(() => createGitHubRelease(tag, sha, { cwd, gh }), /HTTP 403/);
    assert.deepEqual(calls, ['api']);
  }
});

test('after a create error, only a confirmed concurrent release counts as success', () => {
  for (const concurrent of [true, false]) {
    const calls: string[] = [];
    const gh = (command: string) => {
      calls.push(command);
      if (command === 'release') throw new Error('create failed');
      return concurrent && calls.length > 1 ? url : '';
    };
    if (concurrent) assert.equal(createGitHubRelease(tag, sha, { cwd, gh }), url);
    else assert.throws(() => createGitHubRelease(tag, sha, { cwd, gh }), /create failed/);
    assert.deepEqual(calls, ['api', 'release', 'api']);
  }
});

test('a prerelease, invalid tag or changed commit stops before any GitHub request', () => {
  const gh = () => assert.fail('unexpected GitHub request');
  assert.throws(() => createGitHubRelease('v1.1.0-rc.1', sha, { cwd, gh }), /Only stable/);
  assert.throws(() => createGitHubRelease('main', sha, { cwd, gh }), /Expected vX/);
  assert.throws(() => createGitHubRelease(tag, first, { cwd, gh }), /tag moved/);
});
