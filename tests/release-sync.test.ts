import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

interface Job {
  needs: string | string[];
  if?: string;
  strategy?: { 'fail-fast': boolean; matrix: { source: string[] } };
  'continue-on-error'?: boolean;
  permissions?: Record<string, string>;
  outputs?: Record<string, string>;
  steps: { id?: string; run?: string; if?: string; env?: Record<string, string> }[];
}

const { jobs } = Bun.YAML.parse(readFileSync('.github/workflows/publish-npm.yml', 'utf8')) as {
  jobs: { publish: Job; availability: Job; sync: Job; deploy: Job; shadcn: Job; release: Job };
};

test('only a verified stable tag can trigger version sync and deployment', () => {
  assert.equal(jobs.publish.needs, 'verify');
  const publish = jobs.publish.if ?? '';
  assert.match(publish, /github.repository == 'kingne\/ui-engine'/);
  assert.match(publish, /github.ref_type == 'tag'/);
  assert.match(publish, /github.event_name == 'push'/);
  assert.match(publish, /github.event_name == 'workflow_dispatch'/);
  assert.match(publish, /github.actor == 'github-actions\[bot\]'/);
  assert.match(publish, /inputs.tag == github.ref_name/);
  assert.match(publish, /inputs.release_sha == github.sha/);
  assert.match(publish, /!inputs.check_published/);
  assert.deepEqual(jobs.availability.needs, ['verify', 'publish']);
  assert.match(jobs.availability.if ?? '', /needs.publish.result == 'success'/);
  assert.deepEqual(jobs.sync.needs, ['publish', 'availability']);
  assert.match(jobs.sync.if ?? '', /needs.publish.result == 'success'/);
  assert.match(jobs.sync.if ?? '', /!contains\(github.ref_name, '-'\)/);
  assert.deepEqual(jobs.sync.permissions, { contents: 'write' });
  assert.match(jobs.sync.outputs?.sha ?? '', /steps\.revision\.outputs\.sha/);
  assert.equal(jobs.deploy.needs, 'sync');
  assert.equal(jobs.deploy.if, undefined);
  assert.match(jobs.deploy.steps[0]?.env?.SYNC_SHA ?? '', /needs\.sync\.outputs\.sha/);
  assert.match(jobs.deploy.steps[0]?.env?.CHANGED ?? '', /needs\.sync\.outputs\.changed/);
  assert.deepEqual(jobs.deploy.permissions, { actions: 'write' });
});

test('GitHub Release requires both public shadcn installations after successful deployment', () => {
  const cli = jobs.shadcn;
  assert.equal(cli.needs, 'deploy');
  assert.equal(cli.if, undefined);
  assert.deepEqual(cli.permissions, { contents: 'read' });
  assert.deepEqual(cli.strategy, {
    'fail-fast': false,
    matrix: { source: ['website', 'jsdelivr'] },
  });
  assert.equal(cli['continue-on-error'], undefined);
  const check = cli.steps.at(-1);
  assert.equal(check?.run, 'bun run release:shadcn "$RELEASE_TAG" "$REGISTRY_SOURCE"');
  assert.match(check?.env?.REGISTRY_SOURCE ?? '', /^\$\{\{ matrix\.source \}\}$/);
  assert.equal(check?.if, undefined);
  assert.ok(check && !('continue-on-error' in check));
  assert.equal(jobs.release.needs, 'shadcn');
  assert.equal(jobs.release.if, undefined);
  assert.deepEqual(jobs.release.permissions, { contents: 'write' });
  assert.equal(jobs.release.steps.at(-1)?.run, 'bun scripts/github-release.ts "$RELEASE_TAG"');
});

// Exercise the workflow shell without a GitHub token, network requests or real sleeps.
function pages(changed: boolean, result: string, id = '42') {
  const step = jobs.deploy.steps[0]?.run;
  assert(step);
  const mock = `
    gh() {
      case "$2" in
        repos/kingne/ui-engine/actions/workflows/pages.yml/dispatches)
          [[ "$CHANGED" == true && "$*" == *"POST"* && "$*" == *"ref=main"* ]] || exit 2
          echo "$RUN_ID" ;;
        "repos/kingne/ui-engine/actions/workflows/pages.yml/runs?branch=main&head_sha=abc&per_page=1")
          [[ -z "$CHANGED" ]] || exit 3
          echo "$RUN_ID" ;;
        repos/kingne/ui-engine/actions/runs/42)
          echo "$STATE" ;;
        *) exit 4 ;;
      esac
    }
    STATE="main abc in_progress"
    sleep() {
      [[ "$STATE" != "$RESULT" ]] || exit 5
      STATE="$RESULT"
      echo "waiting"
    }
  `;
  return spawnSync('bash', ['-eo', 'pipefail', '-c', mock + step], {
    encoding: 'utf8',
    timeout: 3000,
    env: {
      GITHUB_REPOSITORY: 'kingne/ui-engine',
      GITHUB_SERVER_URL: 'https://github.com',
      CHANGED: changed ? 'true' : '',
      SYNC_SHA: 'abc',
      RUN_ID: id,
      RESULT: result,
    },
  });
}

test('Pages waits for the dispatched run and reuses the exact deployment on a full retry', () => {
  for (const changed of [true, false]) {
    const run = pages(changed, 'main abc completed success');
    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stdout, /runs\/42\nwaiting\nPages result: success/);
  }
});

test('Pages rejects unknown runs, unrelated commits and unsuccessful deployments', () => {
  for (const run of [pages(true, '', 'null'), pages(false, '', '')]) {
    assert.equal(run.status, 1);
    assert.match(run.stdout, /No Pages run/);
  }
  for (const revision of ['main def', 'other abc']) {
    const run = pages(true, `${revision} completed success`);
    assert.equal(run.status, 1);
    assert.match(run.stdout, /expected main at abc/);
  }
  for (const conclusion of ['failure', 'cancelled', 'timed_out', 'skipped']) {
    const run = pages(true, `main abc completed ${conclusion}`);
    assert.equal(run.status, 1);
    assert.match(run.stdout, new RegExp(`Pages result: ${conclusion}`));
  }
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
  const revision = jobs.sync.steps.find((step) => step.id === 'revision')?.run;
  assert(prepare && push && revision);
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
    run(revision, tag);
    assert.equal(readFileSync(output, 'utf8').trim(), `changed=true\nsha=${release}`);
    assert.equal(sync(tag), '');
    run(revision, tag);
    assert.equal(readFileSync(output, 'utf8').trim(), `sha=${release}`);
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
