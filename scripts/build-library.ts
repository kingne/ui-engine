import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const root = resolve(import.meta.dir, '..');
const output = join(root, 'dist');
const staging = await mkdtemp(join(tmpdir(), 'ui-engine-build-'));

async function declarations(project: string, src: string, out: string) {
  execFileSync(
    join(root, 'node_modules/.bin/tsc'),
    [
      '-p',
      project,
      '--noEmit',
      'false',
      '--declaration',
      '--emitDeclarationOnly',
      '--rootDir',
      src,
      '--outDir',
      out,
    ],
    { cwd: root, stdio: 'inherit' },
  );
  // The workspace uses Bundler resolution. NodeNext consumers need explicit ESM paths.
  for await (const path of new Bun.Glob('**/*.d.ts').scan({ cwd: out, absolute: true })) {
    const source = await readFile(path, 'utf8');
    // The npm entry ships one precompiled stylesheet. Only copied sources load local CSS.
    const declaration = source.replace(/^import ['"]\.\/animations\.css['"];\r?\n/m, '');
    const fixed = declaration.replace(
      /(from |import\()(['"])(\.\.?(?:\/[^'"]+)?)\2/g,
      (_, prefix, quote, specifier) => {
        const file = resolve(dirname(path), specifier);
        const suffix = existsSync(`${file}.d.ts`) ? '.js' : '/index.js';
        return prefix + quote + specifier + suffix + quote;
      },
    );
    if (fixed !== source) await writeFile(path, fixed);
  }
}

async function bundle(entry: string, destination: string, client: boolean) {
  const result = await Bun.build({
    entrypoints: [join(root, entry)],
    target: 'browser',
    format: 'esm',
    packages: 'external',
    define: { 'process.env.NODE_ENV': '"production"' },
    throw: true,
  });
  const js = await result.outputs[0]?.text();
  if (!js) throw new Error(`No output for ${entry}`);
  await writeFile(destination, client ? `'use client';\n${js}` : js);
}

try {
  await mkdir(output, { recursive: true });
  for (const name of ['core', 'dom', 'react']) {
    const project = join(root, 'packages', name);
    const pkg = await Bun.file(join(project, 'package.json')).json();
    const dir = join(staging, name);
    await mkdir(dir);
    const entries: Record<string, unknown> = {
      '.': { types: './types/index.d.ts', import: './index.js' },
    };
    await declarations(project, join(project, 'src'), join(dir, 'types'));
    await bundle(`packages/${name}/src/index.ts`, join(dir, 'index.js'), name === 'react');
    const dependencies = { ...pkg.dependencies };
    // Replace workspace ranges with the matching release versions in the archives only.
    for (const [dep, range] of Object.entries(dependencies)) {
      if (range !== 'workspace:*') continue;
      const workspace = dep.replace('@kingne/ui-engine-', '');
      dependencies[dep] = (
        await Bun.file(join(root, 'packages', workspace, 'package.json')).json()
      ).version;
    }
    if (name === 'react') {
      await declarations('registry', 'registry', join(dir, 'registry'));
      await bundle('registry/ui/index.ts', join(dir, 'ui.js'), true);
      execFileSync(
        'bun',
        ['run', 'vite', 'build', '--config', 'vite.library.config.ts', '--outDir', dir],
        { cwd: join(root, 'apps/playground'), stdio: 'inherit' },
      );
      entries['./ui'] = { types: './registry/ui/index.d.ts', import: './ui.js' };
      entries['./styles.css'] = { types: './styles.css.d.ts', default: './styles.css' };
      await writeFile(join(dir, 'styles.css.d.ts'), 'export {};\n');
    }
    await Bun.write(join(dir, 'README.md'), Bun.file(join(project, 'README.md')));
    await Bun.write(
      join(dir, 'package.json'),
      JSON.stringify(
        {
          name: pkg.name,
          description: pkg.description,
          repository: {
            type: 'git',
            url: 'git+https://github.com/kingne/ui-engine.git',
            directory: `packages/${name}`,
          },
          publishConfig: { access: 'public' },
          version: pkg.version,
          type: 'module',
          sideEffects: pkg.sideEffects,
          exports: entries,
          types: './types/index.d.ts',
          dependencies,
          peerDependencies: pkg.peerDependencies,
        },
        null,
        2,
      ),
    );
    execFileSync('bun', ['pm', 'pack', '--ignore-scripts', '--quiet', '--destination', output], {
      cwd: dir,
      stdio: 'inherit',
    });
  }
} finally {
  await rm(staging, { recursive: true, force: true });
}
