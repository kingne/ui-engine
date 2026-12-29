import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { verifyShadcn } from '../scripts/verify-shadcn';

const button = '@ui-engine/button';
const range = '@ui-engine/date-time-range-picker';
const tag = 'v1.2.3';

function results(...names: string[]) {
  return JSON.stringify({
    items: names.map((addCommandArgument) => ({ addCommandArgument })),
    pagination: { total: names.length },
  });
}

// Keep the real temporary project and filesystem checks, replacing only external processes.
function consumer(failure?: string) {
  const commands: string[] = [];
  let directory = '';
  const run = (cwd: string, command: string, ...args: string[]) => {
    directory = cwd;
    const write = (name: string, data: object) => {
      const path = join(cwd, name);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, JSON.stringify(data));
    };
    commands.push([command, ...args].join(' '));
    if (command === 'npm') {
      assert.deepEqual(args, ['install']);
      assert(!readFileSync(join(cwd, 'package.json'), 'utf8').includes('@kingne/'));
      return '';
    }
    if (command === 'node_modules/.bin/tsc') {
      assert.deepEqual(args, ['--project', 'tsconfig.json']);
      if (failure === 'tsc') throw new Error('TypeScript failed');
      return '';
    }
    if (command === process.execPath) {
      assert.deepEqual(args, ['--no-install', 'src/demo.tsx']);
      const save = '<button type="submit">Save</button>';
      return failure === 'ssr' ? save : `${save}<button aria-label="Schedule"></button>`;
    }
    assert.equal(command, 'npx');
    assert.deepEqual(args.slice(0, 2), ['--yes', 'shadcn@4.24.1']);
    const [action, ...params] = args.slice(2);
    switch (action) {
      case 'registry': {
        assert.equal(params[0], 'add');
        const config = JSON.parse(readFileSync(join(cwd, 'components.json'), 'utf8'));
        if (failure === 'repeat' && config.registries['@ui-engine'])
          delete config.registries['@other'];
        config.registries['@ui-engine'] = params[1]?.split('=')[1];
        write('components.json', config);
        return '';
      }
      case 'list':
        assert.deepEqual(params, ['@ui-engine', '--json']);
        return results(button, range);
      case 'search':
        assert.deepEqual(params, ['@ui-engine', '--query', 'date', '--json']);
        if (failure === 'empty') return results();
        if (failure === 'unfiltered') return results(button, range);
        return results(range);
      case 'view': {
        assert.deepEqual(params, [range]);
        const version = failure === 'stale' ? '1.2.2' : '1.2.3';
        return JSON.stringify([
          { name: 'date-time-range-picker', dependencies: [`@kingne/ui-engine-react@${version}`] },
        ]);
      }
      case 'add': {
        assert.deepEqual(params, [button, range, '--yes']);
        if (failure === 'install') throw new Error('Install failed');
        for (const part of ['core', 'dom', 'react']) {
          const name = `@kingne/ui-engine-${part}`;
          write(`node_modules/${name}/package.json`, {
            name,
            version: failure === part ? '1.2.2' : '1.2.3',
          });
        }
        const css = join(cwd, 'src/components/ui/ui-engine/animations.css');
        mkdirSync(dirname(css), { recursive: true });
        writeFileSync(css, failure === 'css' ? '' : '.animate {}');
        return '';
      }
      default:
        throw new Error(`Unexpected command: ${commands.at(-1)}`);
    }
  };
  return { run, commands, directory: () => directory };
}

test('each shadcn source uses a fresh project and the release tag, including before version sync', () => {
  const paths = new Set<string>();
  for (const [source, base] of [
    ['website', 'https://ui-engine.kingoldluck.chatgpt.site/'],
    ['jsdelivr', 'https://cdn.jsdelivr.net/npm/@kingne/ui-engine-registry@1.2.3/'],
  ] as const) {
    const app = consumer();
    verifyShadcn(tag, source, app.run);
    const setup = `npx --yes shadcn@4.24.1 registry add @ui-engine=${base}r/{name}.json`;
    assert.deepEqual(app.commands.slice(1, 3), [setup, setup]);
    assert.equal(app.commands.at(-2), 'node_modules/.bin/tsc --project tsconfig.json');
    assert.equal(app.commands.at(-1), `${process.execPath} --no-install src/demo.tsx`);
    assert(!existsSync(app.directory()));
    paths.add(app.directory());
  }
  assert.equal(paths.size, 2);
});

test('unknown sources, invalid tags and prereleases fail before starting npm', () => {
  const app = consumer();
  assert.throws(() => verifyShadcn(tag, 'unknown', app.run), /website or jsdelivr/);
  assert.throws(() => verifyShadcn('1.2.3', 'website', app.run), /Expected/);
  assert.throws(() => verifyShadcn('v1.2.3-rc.0', 'jsdelivr', app.run), /stable/);
  assert.deepEqual(app.commands, []);
});

for (const [failure, message] of [
  ['repeat', /@other/],
  ['empty', /missing from search/],
  ['unfiltered', /unrelated button/],
  ['stale', /wrong React version/],
  ['install', /Install failed/],
  ['core', /ui-engine-core/],
  ['dom', /ui-engine-dom/],
  ['react', /ui-engine-react/],
  ['css', /Missing animation styles/],
  ['tsc', /TypeScript failed/],
  ['ssr', /Schedule/],
] as const) {
  test(`shadcn verification rejects ${failure} and cleans up the project`, () => {
    const app = consumer(failure);
    assert.throws(() => verifyShadcn(tag, 'website', app.run), message);
    assert(!existsSync(app.directory()));
    if (failure !== 'ssr') assert(!app.commands.some((command) => command.includes('demo.tsx')));
  });
}
