import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

interface Job {
  needs: string | string[];
  if: string;
  permissions?: Record<string, string>;
  steps: { id?: string; run?: string; if?: string }[];
}

const { jobs } = Bun.YAML.parse(readFileSync('.github/workflows/publish-npm.yml', 'utf8')) as {
  jobs: { publish: Job; availability: Job; sync: Job; deploy: Job };
};

test('only verified tag pushes can write main, and only changed commits dispatch Pages', () => {
  assert.deepEqual(jobs.availability.needs, ['verify', 'publish']);
  assert.match(jobs.availability.if, /needs.publish.result == 'success'/);
  assert.equal(jobs.sync.needs, 'availability');
  assert.match(jobs.sync.if, /github.event_name == 'push'/);
  assert.match(jobs.sync.if, /github.ref_type == 'tag'/);
  assert.deepEqual(jobs.sync.permissions, { contents: 'write' });
  assert.equal(jobs.deploy.needs, 'sync');
  assert.equal(jobs.deploy.if, "needs.sync.outputs.changed == 'true'");
  assert.deepEqual(jobs.deploy.permissions, { actions: 'write' });
  assert.match(jobs.deploy.steps[0]?.run ?? '', /gh workflow run pages\.yml .*--ref main/);
});

test('the workflow syncs once on top of main, refuses downgrades and cannot overwrite a concurrent push', () => {
  const root = mkdtempSync(join(tmpdir(), 'ui-engine-sync-'));
  const cwd = join(root, 'main');
  const remote = join(root, 'remote.git');
  const output = join(root, 'outputs');
  const env = { PATH: process.env.PATH, HOME: root, GIT_CONFIG_NOSYSTEM: '1' };
  const git = (...args: string[]) =>
    execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim();
  const prepare = jobs.sync.steps.find((step) => step.id === 'prepare')?.run;
  const push = jobs.sync.steps.find((step) => step.id === 'push')?.run;
  assert(prepare && push);
  try {
    // Run the actual release scripts and workflow shell in an isolated local checkout.
    for (const path of [
      'scripts',
      'package.json',
      'bun.lock',
      'README.md',
      'registry',
      'registry.json',
      'packages/core/src/index.ts',
      'packages/react/src/portal.tsx',
      'apps/playground/registry.ts',
      'packages/core/package.json',
      'packages/dom/package.json',
      'packages/react/package.json',
    ]) {
      cpSync(path, join(cwd, path), { recursive: true });
    }
    for (const dir of ['node_modules', 'apps/playground/node_modules', 'apps/playground/src']) {
      symlinkSync(resolve(dir), join(cwd, dir), 'junction');
    }
    git('init', '-q', '-b', 'main');
    git('init', '-q', '--bare', remote);
    git('remote', 'add', 'origin', remote);
    git('config', 'user.name', 'Release test');
    git('config', 'user.email', 'test@example.invalid');
    git('add', '.');
    git('commit', '-qm', 'tagged source');
    const sha = git('rev-parse', 'HEAD');
    const run = (command: string, tag: string, commit = sha) =>
      execFileSync('bash', ['-e', '-c', command], {
        cwd,
        stdio: 'pipe',
        env: { ...env, GITHUB_SHA: commit, GITHUB_OUTPUT: output, RELEASE_TAG: tag },
      });
    const sync = (tag: string) => {
      writeFileSync(output, '');
      run(prepare, tag);
      return readFileSync(output, 'utf8').trim();
    };
    const versions = ['core', 'dom', 'react', 'registry'].map((name) => {
      const dir = name === 'registry' ? name : `packages/${name}`;
      return JSON.parse(readFileSync(`${dir}/package.json`, 'utf8')).version;
    });
    const major = Math.max(...versions.map((version) => Number(version.split('.')[0]))) + 1;
    const tag = `v${major}.0.0`;
    git('commit', '--allow-empty', '-qm', 'work after the tag');
    const head = git('rev-parse', 'HEAD');
    const unrelated = git('commit-tree', 'HEAD^{tree}', '-m', 'unmerged tag');
    assert.throws(() => run(prepare, tag, unrelated), /must be on main/);
    assert.equal(sync(tag), 'changed=true');
    assert.equal(git('rev-parse', 'HEAD^'), head);
    const release = git('rev-parse', 'HEAD');
    assert.deepEqual(git('show', '--format=', '--name-only', 'HEAD').split('\n').sort(), [
      'README.md',
      'bun.lock',
      'packages/core/package.json',
      'packages/core/src/index.ts',
      'packages/dom/package.json',
      'packages/react/package.json',
      'registry.json',
      'registry/README.md',
      'registry/package.json',
    ]);
    assert(
      readFileSync(join(cwd, 'registry.json'), 'utf8').includes(
        `@kingne/ui-engine-react@${tag.slice(1)}`,
      ),
    );
    run(push, tag);
    assert.equal(sync(tag), '');
    assert.equal(git('rev-parse', 'HEAD'), release);
    assert.throws(() => sync('v0.0.0'), /Refusing to downgrade/);
    assert.throws(() => sync(`v${major + 1}.0.0-rc.1`), /Only stable releases/);
    assert.equal(git('status', '--porcelain'), '');

    assert.equal(sync(`v${major}.0.1`), 'changed=true');
    const concurrent = git('commit-tree', 'HEAD^{tree}', '-p', release, '-m', 'another push');
    git('push', '-q', 'origin', `${concurrent}:refs/heads/main`);
    assert.throws(() => run(push, tag), /rejected/);
    assert.equal(git('--git-dir', remote, 'rev-parse', 'main'), concurrent);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 20_000);
