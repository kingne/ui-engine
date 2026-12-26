import { afterAll, test } from 'bun:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { nextReleaseTag, planRelease } from '../scripts/release-version';

const root = mkdtempSync(join(tmpdir(), 'ui-engine-version-'));
afterAll(() => rmSync(root, { recursive: true, force: true }));

test('increments exactly one component and resets lower components', () => {
  assert.equal(nextReleaseTag('v0.0.4', 'patch'), 'v0.0.5');
  assert.equal(nextReleaseTag('v0.9.10', 'patch'), 'v0.9.11');
  assert.equal(nextReleaseTag('v0.9.10', 'minor'), 'v0.10.0');
  assert.equal(nextReleaseTag('v2.9.10', 'major'), 'v3.0.0');
  assert.throws(() => nextReleaseTag('v0.0.4', 'custom'), /Choose/);
  assert.throws(() => nextReleaseTag('v1.0.0-rc.1', 'patch'), /stable/);
  assert.throws(() => nextReleaseTag('v01.0.0', 'minor'));
  assert.throws(() => nextReleaseTag('v1.0.9007199254740991', 'patch'), /Invalid version/);
});

function fixture() {
  const cwd = mkdtempSync(join(root, 'main-'));
  const git = (...args: string[]) =>
    execFileSync('git', args, {
      cwd,
      encoding: 'utf8',
      env: { PATH: process.env.PATH, HOME: cwd, GIT_CONFIG_NOSYSTEM: '1' },
    }).trim();
  git('init', '-q', '-b', 'main');
  git('config', 'user.name', 'Release test');
  git('config', 'user.email', 'release@example.invalid');
  for (const part of ['core', 'dom', 'react', 'registry']) {
    const dir = join(cwd, part === 'registry' ? part : `packages/${part}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, 'package.json'),
      JSON.stringify({ name: `@kingne/ui-engine-${part}`, version: '0.9.10' }),
    );
  }
  git('add', '.');
  git('commit', '-qm', 'previous stable release');
  git('tag', 'v0.9.9');
  git('tag', '-a', 'v0.9.10', '-m', 'stable');
  const commit = (message: string) => git('commit', '--allow-empty', '-qm', message);
  const head = () => git('rev-parse', 'HEAD');
  const calls: string[] = [];
  const request = async (url: string) => {
    const name = url.slice('https://registry.npmjs.org/'.length);
    calls.push(name);
    return Response.json({ name, 'dist-tags': { latest: '0.9.10' }, versions: { '0.9.10': {} } });
  };
  return { cwd, git, commit, head, calls, request };
}

test('uses stable numeric tag order and verifies all four npm packages without changing Git', async () => {
  const repo = fixture();
  repo.commit('new component');
  repo.git('tag', 'v1.0.0-rc.1');
  repo.git('tag', 'v9.0.00');
  const tags = repo.git('tag');
  assert.deepEqual(await planRelease('minor', repo.head(), repo), {
    current: 'v0.9.10',
    next: 'v0.10.0',
  });
  assert.deepEqual(
    repo.calls,
    ['core', 'dom', 'react', 'registry'].map((p) => `@kingne/ui-engine-${p}`),
  );
  assert.equal(repo.git('tag'), tags);
  assert.equal(repo.git('status', '--porcelain'), '');
});

test('repeated clicks skip the tagged commit and the subsequent version-only commit', async () => {
  const repo = fixture();
  repo.commit('new component');
  repo.git('tag', 'v0.9.11');
  assert.equal((await planRelease('patch', repo.head(), repo)).next, undefined);
  repo.commit('chore: sync npm release v0.9.11');
  assert.equal((await planRelease('major', repo.head(), repo)).next, undefined);
  assert.deepEqual(repo.calls, []);
  repo.commit('more work before synchronization');
  await assert.rejects(planRelease('patch', repo.head(), repo), /not synchronized/);
});

test('stale checkout, a different npm latest, an occupied version or a lookup error block a tag', async () => {
  const repo = fixture();
  const old = repo.head();
  repo.commit('new component');
  await assert.rejects(planRelease('patch', old, repo), /Unexpected checkout/);
  for (const [latest, versions, error] of [
    ['0.9.9', {}, /disagree/],
    ['0.9.10', { '0.9.11': {} }, /already exists/],
  ] as const) {
    const request = async () =>
      Response.json({ name: '@kingne/ui-engine-core', 'dist-tags': { latest }, versions });
    await assert.rejects(planRelease('patch', repo.head(), { ...repo, request }), error);
  }
  const request = async () => new Response(null, { status: 503 });
  await assert.rejects(planRelease('patch', repo.head(), { ...repo, request }), /HTTP 503/);
});

interface Job {
  if?: string;
  needs?: string | string[];
  permissions: Record<string, string>;
  steps: { run?: string }[];
}
const workflow = Bun.YAML.parse(readFileSync('.github/workflows/release-version.yml', 'utf8')) as {
  on: { workflow_dispatch: { inputs: { bump: { type: string; options: string[] } } } };
  concurrency: { group: string; 'cancel-in-progress': boolean };
  jobs: { plan: Job; tag: Job; dispatch: Job };
};
const { plan, tag, dispatch } = workflow.jobs;

test('the manual workflow serializes all bumps and keeps previews and empty plans read-only', () => {
  assert.deepEqual(Object.keys(workflow.on), ['workflow_dispatch']);
  const { bump } = workflow.on.workflow_dispatch.inputs;
  assert.equal(bump.type, 'choice');
  assert.deepEqual(bump.options, ['patch', 'minor', 'major']);
  assert.deepEqual(workflow.concurrency, {
    group: 'ui-engine-version',
    'cancel-in-progress': false,
  });
  assert.match(plan.if ?? '', /github.ref == 'refs\/heads\/main'/);
  assert.deepEqual(plan.permissions, { contents: 'read' });
  assert.equal(tag.needs, 'plan');
  assert.equal(tag.if, "inputs.preview == false && needs.plan.outputs.tag != ''");
  assert.deepEqual(tag.permissions, { contents: 'write' });
  assert.deepEqual(dispatch.needs, ['plan', 'tag']);
  assert.equal(dispatch.if, undefined);
  assert.deepEqual(dispatch.permissions, { actions: 'write' });
});

// Run the actual shell steps with a local GitHub API stand-in. No token or network.
function run(job: Job, overrides: Record<string, string> = {}) {
  const cwd = mkdtempSync(join(root, 'actions-'));
  const mock = `
    gh() {
      echo "$*" >> calls
      case "$2" in
        */git/ref/heads/main) echo "$MAIN" ;;
        */git/tags) echo tag-object ;;
        */git/refs) return "$CREATE_STATUS" ;;
        */publish-npm.yml/runs?*) echo "$EXISTING" ;;
        */publish-npm.yml/dispatches) echo 123 ;;
        *) exit 10 ;;
      esac
    }
  `;
  const result = spawnSync('bash', ['-eo', 'pipefail', '-c', mock + job.steps[0]?.run], {
    cwd,
    encoding: 'utf8',
    env: {
      MAIN: 'abc',
      GITHUB_SHA: 'abc',
      GITHUB_STEP_SUMMARY: 'summary',
      GITHUB_REPOSITORY: 'kingne/ui-engine',
      GITHUB_SERVER_URL: 'https://github.com',
      TAG: 'v0.9.11',
      CREATE_STATUS: '0',
      ...overrides,
    },
  });
  return { ...result, calls: readFileSync(join(cwd, 'calls'), 'utf8').trim().split('\n') };
}

test('tag creation pins the requested SHA, refuses stale main and cannot overwrite an existing ref', () => {
  const created = run(tag);
  assert.equal(created.status, 0, created.stderr);
  assert.match(created.calls[1] ?? '', /git\/tags --method POST .*tag=v0.9.11 .*object=abc/);
  assert.match(
    created.calls[2] ?? '',
    /git\/refs --method POST .*ref=refs\/tags\/v0.9.11 .*sha=tag-object/,
  );
  const stale = run(tag, { MAIN: 'changed' });
  assert.equal(stale.status, 1);
  assert.equal(stale.calls.length, 1);
  const conflict = run(tag, { CREATE_STATUS: '22' });
  assert.equal(conflict.status, 22);
  assert.equal(conflict.calls.length, 3);
});

test('dispatch binds the tag and SHA and reuses an existing publication after a lost response', () => {
  const first = run(dispatch);
  assert.equal(first.status, 0, first.stderr);
  assert.match(first.calls[0] ?? '', /runs\?head_sha=abc.*Publish v0.9.11/);
  assert.match(first.calls[1] ?? '', /dispatches --method POST -f ref=v0.9.11/);
  assert.match(first.calls[1] ?? '', /inputs\[tag\]=v0.9.11 .*inputs\[release_sha\]=abc/);
  assert.match(first.stdout, /actions\/runs\/123/);
  const retry = run(dispatch, { EXISTING: '456' });
  assert.equal(retry.status, 0);
  assert.equal(retry.calls.length, 1);
  assert.match(retry.stdout, /actions\/runs\/456/);
});
