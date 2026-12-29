import './dom';
import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { act } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { generateApi } from '../apps/playground/component-api';
import App from '../apps/playground/src/App';
import { entries, exampleCode, slug } from '../apps/playground/src/catalog';
import { Detail, Guide } from '../apps/playground/src/Docs';
import { Home } from '../apps/playground/src/Home';
import { RegistryInstall } from '../apps/playground/src/RegistryInstall';
import { installNames, localExampleCode } from '../apps/playground/src/registry-example';
import registryPackage from '../registry/package.json';

const official = 'https://ui-engine.kingoldluck.chatgpt.site/r/';
const pinned = `https://cdn.jsdelivr.net/npm/@kingne/ui-engine-registry@${registryPackage.version}/r/`;

test('every document uses the public npm scope and has named, typed API rows', () => {
  const api = generateApi(entries);
  assert.equal(Object.keys(api).length, entries.length);
  for (const entry of entries) {
    assert.match(exampleCode(entry), /from '@kingne\/ui-engine-react(\/ui)?'/);
    const props = api[entry.name];
    assert.ok(props?.length, entry.name);
    assert.equal(props.length, new Set(props.map((p) => p.name)).size);
    for (const prop of props) {
      assert.ok(prop.description && prop.type && prop.name);
      assert.doesNotMatch(prop.type, /\/Users\/|node_modules|workspace:/);
    }
  }
  assert.ok(api.DateTimeRangePicker?.some((p) => p.name === 'label' && p.required));
  assert.ok(api.Button?.some((p) => p.name === 'variant' && p.type.includes('outline')));
}, 15000);

test('the guide registers the URL template once before using namespaced commands', () => {
  const guide = renderToString(<Guide />);
  const init = guide.indexOf('npx shadcn@latest init');
  const register = guide.indexOf(
    `npx shadcn@latest registry add @ui-engine=${official}{name}.json`,
  );
  const add = guide.indexOf('npx shadcn@latest add @ui-engine/button');
  assert.ok(init >= 0 && init < register && register < add);
  assert.equal(guide.match(/shadcn@latest registry add/g)?.length, 1);
  assert.ok(guide.includes('npx shadcn@latest add kingne/ui-engine/button'));
  assert.ok(guide.includes('npx shadcn@latest list @ui-engine'));
  assert.ok(guide.includes('npx shadcn@latest search @ui-engine --query date'));
  assert.ok(guide.includes('npx shadcn@latest view @ui-engine/date-picker'));
  assert.doesNotMatch(guide, /127\.0\.0\.1|localhost/);
  assert.ok(
    guide.includes('npx shadcn@latest add @ui-engine/date-picker @ui-engine/checkbox-group'),
  );
  assert.match(guide, /npm install @kingne\/ui-engine-react/);
  assert.match(guide, /pnpm add @kingne\/ui-engine-react/);
});

test('CLI snippets import each installed file once and keep shared hooks in the React package', () => {
  for (const entry of entries) {
    const names = installNames(entry);
    const code = localExampleCode(entry);
    assert.equal(names[0], slug(entry.name));
    assert.ok(!code.includes('@kingne/ui-engine-react/ui'), entry.name);
    const files = [...code.matchAll(/from '@\/components\/ui\/ui-engine\/([^']+)'/g)].map(
      (match) => match[1],
    );
    assert.deepEqual(files.sort(), names.sort(), entry.name);
    if (entry.name === 'Card') {
      assert.deepEqual(names, ['button', 'card']);
      assert.ok(code.includes('import { Card, CardHeader, CardContent, CardFooter }'));
    }
    if (entry.name === 'Toast')
      assert.ok(code.includes("import { useToast } from '@kingne/ui-engine-react'"));
    if (entry.name === 'RowSelection') assert.deepEqual(names, ['checkbox-group', 'row-selection']);
  }
});

test('the landing page exposes working documentation destinations and demo navigation', () => {
  assert.ok(renderToString(<App />).includes('href="https://github.com/kingne/ui-engine"'));
  const view = renderToString(<Home accent={0} setAccent={() => {}} />);
  for (const text of ['#guide', '#overview', '数据表格', '日期与时间', '添加成员', '总访问量'])
    assert.ok(view.includes(text), text);
});

function Sample() {
  return <input defaultValue="example" />;
}

test('every component can be added by name, direct URL or GitHub slug', () => {
  for (const entry of entries) {
    const page = renderToString(<RegistryInstall entry={entry} />);
    const name = slug(entry.name);
    assert.ok(page.includes(`npx shadcn@latest add @ui-engine/${name}</code>`), name);
    assert.ok(page.includes(`npx shadcn@latest add ${official}${name}.json`), name);
    assert.ok(page.includes(`npx shadcn@latest add kingne/ui-engine/${name}`), name);
    assert.ok(!page.includes('npx shadcn@latest search'));
  }
});

test('registry setup hydrates and keeps the registration, config and direct URL in sync', async () => {
  const button = entries.find((entry) => entry.name === 'Button');
  assert.ok(button);
  const view = <RegistryInstall entry={button} />;
  const host = document.body.appendChild(document.createElement('div'));
  host.innerHTML = renderToString(view);
  const errors: unknown[] = [];
  let root: Root | undefined;
  const base = document.head.appendChild(document.createElement('base'));
  base.href = 'https://docs.example.org/ui/index.html#button';
  try {
    await act(async () => {
      root = hydrateRoot(host, view, { onRecoverableError: (e) => errors.push(e) });
    });
    assert.deepEqual(errors, []);
    const setup = host.querySelector('details');
    assert.ok(setup && !setup.open);
    setup.querySelector('summary')?.click();
    assert.ok(setup.open);
    const source = setup.querySelector('select');
    assert.ok(source);
    for (const [choice, url] of [
      ['site', 'https://docs.example.org/ui/r/'],
      ['cdn', pinned],
      ['official', official],
    ] as const) {
      await act(async () => {
        source.value = choice;
        source.dispatchEvent(new window.Event('change', { bubbles: true }));
      });
      const template = `${url}{name}.json`;
      assert.equal(
        setup.querySelector('pre code')?.textContent,
        `npx shadcn@latest registry add @ui-engine=${template}`,
      );
      assert.deepEqual(
        JSON.parse(setup.querySelector('code[data-language="components.json"]')?.textContent ?? ''),
        { registries: { '@ui-engine': template } },
      );
      assert.ok(host.textContent?.includes(`npx shadcn@latest add ${url}button.json`));
      assert.ok(host.textContent?.includes('npx shadcn@latest add @ui-engine/button'));
      assert.ok(host.textContent?.includes('npx shadcn@latest add kingne/ui-engine/button'));
    }
    base.href = 'https://docs.example.org/project$(demo)/';
    await act(async () => {
      source.value = 'site';
      source.dispatchEvent(new window.Event('change', { bubbles: true }));
    });
    assert.equal(
      setup.querySelector('pre code')?.textContent,
      "npx shadcn@latest registry add '@ui-engine=https://docs.example.org/project$(demo)/r/{name}.json'",
    );
  } finally {
    base.remove();
    await act(async () => root?.unmount());
    host.remove();
  }
});

test('the documentation hydrates the live sample, toggles code and resets only that sample', async () => {
  const entry = entries.find((e) => e.name === 'Button');
  assert.ok(entry);
  const docs = {
    examples: { Button: Sample },
    props: { Button: [{ name: 'variant', type: 'string', required: false, description: '外观' }] },
  };
  const view = <Detail docs={docs} entry={entry} />;
  const host = document.body.appendChild(document.createElement('div'));
  host.innerHTML = renderToString(view);
  const findButton = (name: string) => {
    const button = [...host.querySelectorAll('button')].find((node) =>
      node.textContent?.includes(name),
    );
    assert.ok(button, name);
    return button;
  };
  const errors: unknown[] = [];
  let root: Root | undefined;
  try {
    const input = host.querySelector<HTMLInputElement>('.live-frame input');
    assert.ok(input);
    await act(async () => {
      root = hydrateRoot(host, view, { onRecoverableError: (e) => errors.push(e) });
    });
    assert.deepEqual(errors, []);
    assert.equal(host.querySelector('.live-frame input'), input);
    assert.equal(findButton('shadcn CLI').getAttribute('aria-selected'), 'true');
    input.value = 'editing';
    await act(async () => findButton('代码').click());
    assert.equal(findButton('代码').getAttribute('aria-selected'), 'true');
    assert.equal(host.querySelector('#preview code')?.textContent, localExampleCode(entry));
    assert.ok(!host.textContent?.includes('@kingne/ui-engine-react/styles.css'));
    await act(async () => findButton('npm').click());
    assert.equal(host.querySelector('#preview code')?.textContent, exampleCode(entry));
    assert.ok(host.textContent?.includes('@kingne/ui-engine-react/styles.css'));
    await act(async () => findButton('shadcn CLI').click());
    assert.equal(host.querySelector('#preview code')?.textContent, localExampleCode(entry));
    await act(async () => findButton('预览').click());
    assert.equal(input.value, 'editing');
    await act(async () => findButton('重置示例').click());
    assert.equal(host.querySelector<HTMLInputElement>('.live-frame input')?.value, 'example');
    assert.equal(
      host.querySelector('.doc-contents a:last-child')?.getAttribute('href'),
      '#button/api',
    );
    assert.match(host.querySelector('table[aria-label="组件属性"]')?.textContent ?? '', /variant/);
  } finally {
    await act(async () => root?.unmount());
    host.remove();
  }
});
