import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import registry from '../registry/package.json';
import { parseReleaseTag } from './prepare-release';

interface SearchResult {
  items: { addCommandArgument: string }[];
  pagination: { total: number };
}

function prepareConsumer(cwd: string) {
  const json = (name: string, data: object) => writeFileSync(join(cwd, name), JSON.stringify(data));
  json('package.json', {
    name: 'shadcn-consumer',
    private: true,
    type: 'module',
    dependencies: { react: '19.3.1', 'react-dom': '19.3.1', tailwindcss: '4.3.5' },
    devDependencies: {
      typescript: '7.0.2',
      '@types/react': '19.3.4',
      '@types/react-dom': '19.3.0',
    },
  });
  json('tsconfig.json', {
    compilerOptions: {
      target: 'ES2022',
      module: 'ESNext',
      moduleResolution: 'Bundler',
      jsx: 'react-jsx',
      paths: { '@/*': ['./src/*'] },
      strict: true,
      noEmit: true,
      noUncheckedSideEffectImports: true,
      skipLibCheck: true,
    },
    include: ['src'],
  });
  const config = {
    $schema: 'https://ui.shadcn.com/schema.json',
    style: 'new-york',
    rsc: false,
    tsx: true,
    tailwind: {
      config: '',
      css: 'src/index.css',
      baseColor: 'neutral',
      cssVariables: true,
      prefix: '',
    },
    aliases: {
      components: '@/components',
      ui: '@/components/ui',
      lib: '@/lib',
      hooks: '@/hooks',
      utils: '@/lib/utils',
    },
    registries: { '@other': 'https://example.org/r/{name}.json' },
  };
  json('components.json', config);
  mkdirSync(join(cwd, 'src'));
  writeFileSync(join(cwd, 'src/index.css'), '@import "tailwindcss";\n');
  writeFileSync(
    join(cwd, 'src/demo.tsx'),
    `import { renderToStaticMarkup } from 'react-dom/server';
import { Button } from '@/components/ui/ui-engine/button';
import { DateTimeRangePicker } from '@/components/ui/ui-engine/date-time-range-picker';

console.log(renderToStaticMarkup(<section>
  <Button type="submit">Save</Button>
  <DateTimeRangePicker label="Schedule" />
</section>));
`,
  );
  return config;
}

function execute(cwd: string, command: string, ...args: string[]) {
  console.log(command, ...args);
  return execFileSync(command, args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
    env: {
      ...process.env,
      npm_config_ignore_scripts: 'true',
      npm_config_fund: 'false',
      npm_config_audit: 'false',
    },
  });
}

export function verifyShadcn(tag: string, source: string, run = execute) {
  const { version, channel } = parseReleaseTag(tag);
  assert.equal(channel, 'latest', 'Only stable releases deploy the website');
  assert(source === 'website' || source === 'jsdelivr', 'Expected website or jsdelivr');
  // The tagged commit predates the version sync on main. Pin jsDelivr to the tag.
  const base =
    source === 'website'
      ? registry.homepage
      : `https://cdn.jsdelivr.net/npm/${registry.name}@${version}/`;
  const template = `${base}r/{name}.json`;
  const cwd = mkdtempSync(join(tmpdir(), `ui-engine-${source}-`));
  const read = (file: string) => JSON.parse(readFileSync(join(cwd, file), 'utf8'));
  const cli = (...args: string[]) => run(cwd, 'npx', '--yes', 'shadcn@4.24.1', ...args);
  try {
    const config = prepareConsumer(cwd);
    run(cwd, 'npm', 'install');
    // Register twice. The second call must leave the project configuration intact.
    for (let attempt = 0; attempt < 2; attempt++) {
      cli('registry', 'add', `@ui-engine=${template}`);
      assert.deepEqual(read('components.json'), {
        ...config,
        registries: { ...config.registries, '@ui-engine': template },
      });
    }

    const button = '@ui-engine/button';
    const range = '@ui-engine/date-time-range-picker';
    const catalog: SearchResult = JSON.parse(cli('list', '@ui-engine', '--json'));
    assert(
      catalog.items.some((item) => item.addCommandArgument === button),
      'Button missing from catalog',
    );
    const search: SearchResult = JSON.parse(
      cli('search', '@ui-engine', '--query', 'date', '--json'),
    );
    const matches = search.items.map((item) => item.addCommandArgument);
    assert(matches.includes(range), 'DateTimeRangePicker missing from search');
    assert(!matches.includes(button), 'Search returned an unrelated button');
    const [item] = JSON.parse(cli('view', range));
    assert.equal(item.name, 'date-time-range-picker');
    assert(
      item.dependencies.includes(`@kingne/ui-engine-react@${version}`),
      'Registry returned the wrong React version',
    );

    cli('add', button, range, '--yes');
    for (const part of ['core', 'dom', 'react']) {
      const name = `@kingne/ui-engine-${part}`;
      const pkg = read(`node_modules/${name}/package.json`);
      assert.equal(pkg.name, name);
      assert.equal(pkg.version, version, `Unexpected installed version of ${name}`);
    }
    const css = readFileSync(join(cwd, 'src/components/ui/ui-engine/animations.css'), 'utf8');
    assert(css.trim(), 'Missing animation styles');
    run(cwd, 'node_modules/.bin/tsc', '--project', 'tsconfig.json');
    const html = run(cwd, process.execPath, '--no-install', 'src/demo.tsx');
    assert.match(html, /<button[^>]*type="submit"[^>]*>Save<\/button>/);
    assert.match(html, /aria-label="Schedule/);
    console.log(
      `Verified ${source} ${tag}: ${catalog.pagination.total} items, ${search.pagination.total} date matches, install, TypeScript and SSR.`,
    );
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

if (import.meta.main) verifyShadcn(process.argv[2] ?? '', process.argv[3] ?? '');
