import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { entries, exampleCode, slug } from '../apps/playground/src/catalog';

const root = resolve(import.meta.dir, '..');
const archives = [];
for (const name of ['core', 'dom', 'react']) {
  const { version } = await Bun.file(join(root, `packages/${name}/package.json`)).json();
  archives.push(join(root, 'dist', `kingne-ui-engine-${name}-${version}.tgz`));
}

const cwd = await mkdtemp(join(tmpdir(), 'ui-engine-consumer-'));
const modules = join(cwd, 'node_modules');
try {
  // Use local React packages while still checking the published peer ranges.
  const dependencies: Record<string, string> = {};
  for (const peer of ['react', 'react-dom', '@types/react', '@types/react-dom']) {
    dependencies[peer] = `file:${await realpath(join(root, 'node_modules', peer))}`;
  }
  await writeFile(
    join(cwd, 'package.json'),
    JSON.stringify({ name: 'consumer', private: true, type: 'module', dependencies }),
  );
  execFileSync(
    'npm',
    ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', ...archives],
    {
      cwd,
      stdio: 'inherit',
      env: { ...process.env, npm_config_cache: join(cwd, '.npm') },
    },
  );
  for (const entry of ['index', 'ui']) {
    const source = await readFile(join(modules, '@kingne/ui-engine-react', `${entry}.js`), 'utf8');
    if (!source.startsWith("'use client'") || source.includes('jsx-dev-runtime'))
      throw new Error(`Invalid React bundle: ${entry}`);
  }
  await writeFile(
    join(cwd, 'demo.tsx'),
    `
    import {Field} from '@kingne/ui-engine-core';
    import {useField, DatePicker} from '@kingne/ui-engine-react';
    import {Button, Calendar, Toast, Table} from '@kingne/ui-engine-react/ui';
    import '@kingne/ui-engine-react/styles.css';
    const field=new Field('');
    export function Demo() {
      const value=useField(field);
      return <><Button>Save</Button><Calendar value={value} onValueChange={next=>field.set(next)}/>
        <DatePicker label="Date" defaultValue="2028-02-29"/></>;
    }
    // @ts-expect-error A controlled calendar needs a callback.
    const bad=<Calendar value=""/>;
  `,
  );
  const samples = [];
  for (const entry of entries) {
    const file = `${slug(entry.name)}.tsx`;
    await writeFile(join(cwd, file), exampleCode(entry));
    samples.push(file);
  }
  execFileSync(
    join(root, 'node_modules/.bin/tsc'),
    [
      '--strict',
      '--noEmitOnError',
      '--jsx',
      'react-jsx',
      '--module',
      'nodenext',
      '--target',
      'es2022',
      '--noUncheckedSideEffectImports',
      'demo.tsx',
      ...samples,
    ],
    { cwd, stdio: 'inherit' },
  );
  await writeFile(
    join(cwd, 'render.mjs'),
    `
    import {strict as assert} from 'node:assert';
    import {readFileSync} from 'node:fs';
    import {createElement as h} from 'react';
    import {renderToString} from 'react-dom/server';
    import {CORE_VERSION, Field} from '@kingne/ui-engine-core';
    import {computePosition} from '@kingne/ui-engine-dom';
    import {DatePicker} from '@kingne/ui-engine-react';
    import {Button, Calendar} from '@kingne/ui-engine-react/ui';
    const core = JSON.parse(readFileSync('node_modules/@kingne/ui-engine-core/package.json', 'utf8'));
    assert.equal(CORE_VERSION, core.version);
    assert.equal(new Field('ready').get(),'ready');
    assert.equal(typeof computePosition,'function');
    assert.match(renderToString(h(DatePicker,{label:'Visit',value:'2028-02-29',onValueChange(){}})),/2028-02-29/);
    assert.match(renderToString(h(Button,{loading:true},'Save')),/disabled/);
    assert.match(renderToString(h(Calendar,{defaultMonth:'2028-02'})),/2028-02-29/);
    for(const file of process.argv.slice(2)){
      const {default:Example} = await import('./'+file);
      assert.doesNotThrow(()=>renderToString(h(Example)),file);
    }
    const css=readFileSync(new URL(import.meta.resolve('@kingne/ui-engine-react/styles.css')),'utf8');
    for(const token of ['.bg-primary','--foreground','ui-panel-enter','ui-spin','ui-pulse','ui-drawer-enter','prefers-reduced-motion']) assert.ok(css.includes(token),token);
    assert.ok(!css.includes('.text-action'));
    assert.ok(!css.includes('.library-header'));
  `,
  );
  execFileSync('node', ['render.mjs', ...samples.map((file) => file.replace('.tsx', '.js'))], {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, NODE_ENV: 'production' },
  });
  console.log(
    `Installed packages passed Node ESM, TypeScript (${samples.length} examples), CSS and React SSR checks.`,
  );
} finally {
  await rm(cwd, { recursive: true, force: true });
}
