import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path/posix';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import registryPackage from '../../registry/package.json';
import { entries, slug } from './src/catalog';
import { installNames, localExampleCode } from './src/registry-example';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const schema = 'https://ui.shadcn.com/schema';
const destination = '@ui/ui-engine/';

function sourcePath(stem: string) {
  if (stem === 'registry/ui/portal') return 'packages/react/src/portal.tsx';
  if (stem.startsWith('registry/ui/animations/')) return `${stem.replace('ui/', '')}.ts`;
  return existsSync(join(root, `${stem}.tsx`)) ? `${stem}.tsx` : `${stem}.ts`;
}

function sourceFile(path: string) {
  const name = basename(path);
  const content = read(path);
  if (path.startsWith('registry/styles/')) {
    return {
      file: { path, type: 'registry:file', target: destination + name, content },
      local: [],
    };
  }
  const imports = ts.preProcessFile(content).importedFiles;
  const local = imports
    .filter(({ fileName }) => fileName.startsWith('.') && !fileName.endsWith('.css'))
    .map(({ fileName }) => sourcePath(join(dirname(path), fileName)));
  if (imports.some(({ fileName }) => fileName === './animations.css')) {
    local.push('registry/styles/animations.css', 'registry/styles/animations.css.d.ts');
  }

  // Keep animation helpers under the installed component folder, away from other registries.
  const folder = path.startsWith('registry/animations/') ? 'animations/' : '';
  const file = {
    path,
    type: 'registry:ui',
    target: destination + folder + name,
    content,
  };
  return { file, local };
}

export function buildRegistry() {
  const pkg = JSON.parse(read('packages/react/package.json'));
  const sources = new Map<string, ReturnType<typeof sourceFile>>();
  const output = new Map<string, string>();
  const components = entries.map((entry) => ({
    name: slug(entry.name),
    title: `${entry.name} ${entry.title}`,
    description: entry.description,
    roots: installNames(entry),
    usesReactPackage: localExampleCode(entry).includes(pkg.name),
  }));
  components.push({
    name: 'animated-tabs-indicator',
    title: 'AnimatedTabsIndicator 动画指示器',
    description: '使用 Web Animations API 的可选 Tabs 指示器。',
    roots: ['animated-tabs-indicator'],
    usesReactPackage: false,
  });

  const items = components.map(({ name, title, description, roots, usesReactPackage }) => {
    // Each URL works alone. Bare registryDependencies would resolve against shadcn's registry.
    const paths = new Set(roots.map((stem) => sourcePath(`registry/ui/${stem}`)));
    const files = [];
    for (const path of paths) {
      const source = sources.get(path) ?? sourceFile(path);
      sources.set(path, source);
      files.push(source.file);
      for (const dependency of source.local) paths.add(dependency);
    }
    const dependencies =
      usesReactPackage || files.some(({ content }) => content.includes(pkg.name))
        ? [`${pkg.name}@${pkg.version}`]
        : [];
    const item = {
      name,
      type: name === 'row-selection' ? 'registry:hook' : 'registry:ui',
      title,
      description,
      dependencies,
    };
    output.set(
      `r/${name}.json`,
      JSON.stringify({ $schema: `${schema}/registry-item.json`, ...item, files }),
    );
    return { ...item, files: files.map(({ path, type, target }) => ({ path, type, target })) };
  });

  const index = JSON.stringify({
    $schema: `${schema}/registry.json`,
    name: 'ui-engine',
    homepage: `https://www.npmjs.com/package/${registryPackage.name}`,
    items,
  });
  output.set('registry.json', index);
  output.set('r/registry.json', index);
  return output;
}
