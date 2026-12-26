import { TabsList, TabsPanel, TabsTrigger, useTabs } from '@kingne/ui-engine-react';
import { Button, CodeBlock, Switch } from '@kingne/ui-engine-react/ui';
import { type ComponentType, useState } from 'react';
import registryPackage from '../../../registry/package.json';
import { type ApiProp, ApiTable } from './ApiTable';
import { type Entry, entries, exampleCode, groups, slug } from './catalog';
import { Demo } from './examples';
import { type Accent, AccentPicker } from './Home';
import { palettes } from './palettes';
import { localExampleCode } from './registry-example';
import { StateExamples } from './StateExamples';

export type Documentation = {
  examples: Record<string, ComponentType>;
  props: Record<string, ApiProp[]>;
};

const managers = [
  { value: 'npm', command: 'npm install' },
  { value: 'pnpm', command: 'pnpm add' },
  { value: 'yarn', command: 'yarn add' },
  { value: 'bun', command: 'bun add' },
];

const installers = [
  { value: 'shadcn', label: 'shadcn CLI' },
  ...managers.map(({ value }) => ({ value, label: value })),
];

const publicRegistry = `https://cdn.jsdelivr.net/npm/${registryPackage.name}@${registryPackage.version}/r/`;

function useInstallation() {
  const tabs = useTabs({ items: installers });
  const [registry, setRegistry] = useState(publicRegistry);
  return { tabs, registry, setRegistry };
}

function Install({
  installation,
  entry,
}: {
  installation: ReturnType<typeof useInstallation>;
  entry?: Entry;
}) {
  const { tabs, registry, setRegistry } = installation;
  const fromCDN = registry === publicRegistry;
  const name = entry ? slug(entry.name) : 'button';
  const url = `${registry}${name}.json`;
  const source = /^[\w:./@%~-]+$/.test(url) ? url : `'${url.replace(/'/g, '%27')}'`;
  return (
    <div>
      <TabsList tabs={tabs} className="doc-tabs flex-wrap gap-x-4 gap-y-0" aria-label="安装方式">
        {installers.map(({ value, label }) => (
          <TabsTrigger key={value} value={value} tabs={tabs}>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsPanel
        tabs={tabs}
        value="shadcn"
        className="mt-3 space-y-3 text-sm leading-6 text-muted-foreground"
      >
        {entry ? (
          <p>
            完成<a href="#guide">项目初始化</a>后，运行下方命令添加 {entry.name} 和示例依赖。
          </p>
        ) : (
          <>
            <p>
              在已有的 Tailwind CSS v4 项目根目录中初始化 shadcn。已有 <code>components.json</code>{' '}
              时跳过这一步。
            </p>
            <CodeBlock language="终端" code="npx shadcn@latest init" />
            <p>
              按需添加组件。以<a href="#button">Button</a>为例，运行以下命令。
            </p>
          </>
        )}
        <CodeBlock language="终端" code={`npx shadcn@latest add ${source}`} />
        <div className="flex flex-wrap items-center gap-x-3 text-xs">
          {fromCDN ? `jsDelivr · v${registryPackage.version}` : '本站 Registry'}
          <button
            type="button"
            className="text-action"
            onClick={() => {
              if (!fromCDN) return setRegistry(publicRegistry);
              const base = new URL(document.baseURI);
              setRegistry(base.origin + new URL('./r/', base).pathname);
            }}
          >
            {fromCDN ? '切换到本站地址' : '切换到 jsDelivr'}
          </button>
        </div>
        <details className="space-y-3">
          <summary className="cursor-pointer font-medium text-foreground hover:text-primary">
            从 GitHub 直接安装
          </summary>
          <CodeBlock language="终端" code={`npx shadcn@latest add kingne/ui-engine/${name}`} />
          {!entry && (
            <>
              <p>
                使用 GitHub 仓库名时无需配置 <code>registries</code>。也可以按关键词查找组件。
              </p>
              <CodeBlock
                language="终端"
                code="npx shadcn@latest search kingne/ui-engine --query date"
              />
            </>
          )}
        </details>
      </TabsPanel>
      {managers.map(({ value, command }) => (
        <TabsPanel key={value} value={value} tabs={tabs}>
          <CodeBlock className="mt-3" language="终端" code={`${command} @kingne/ui-engine-react`} />
        </TabsPanel>
      ))}
    </div>
  );
}

const views = [
  { value: 'preview', label: '预览' },
  { value: 'code', label: '代码' },
];
const sections = [
  ['preview', '预览与代码'],
  ['install', '安装'],
  ['usage', '使用方法'],
  ['examples', '更多示例'],
  ['api', 'API 参考'],
];

export function Detail({ entry, docs }: { entry: Entry; docs?: Documentation | undefined }) {
  const [reset, setReset] = useState(0);
  const position = entries.indexOf(entry);
  const previous = entries[position - 1];
  const next = entries[position + 1];
  const name = entry.name;
  const Sample = docs?.examples[name];
  const tabs = useTabs({ items: views });
  const installation = useInstallation();
  const local = installation.tabs.value === 'shadcn';
  const group = groups.find((g) => g.items.includes(entry));
  const code = local ? localExampleCode(entry) : exampleCode(entry);
  const imports = code
    .split('\n')
    .filter((line) => line.startsWith('import '))
    .join('\n');
  return (
    <div className="detail-layout">
      <article className="doc-article">
        <div className="mb-6 flex items-center gap-2 text-[13px] text-muted-foreground">
          <a className="hover:text-primary" href="#overview">
            组件
          </a>
          <span>/</span>
          {group && (
            <a className="hover:text-primary" href={`#group-${groups.indexOf(group)}`}>
              {group.title}
            </a>
          )}
          <span>/</span>
          {entry.title}
        </div>
        <h1>
          {name}
          <span>{entry.title}</span>
        </h1>
        <p>{entry.description}</p>
        <section id="preview" className="mt-6">
          <div className="flex items-center justify-between">
            <TabsList tabs={tabs} aria-label="示例视图" className="doc-tabs">
              {views.map((v) => (
                <TabsTrigger key={v.value} tabs={tabs} value={v.value}>
                  {v.label}
                </TabsTrigger>
              ))}
            </TabsList>
            <button className="text-action" type="button" onClick={() => setReset((n) => n + 1)}>
              ↻ 重置示例
            </button>
          </div>
          <TabsPanel tabs={tabs} value="preview" className="mt-3">
            <div className="live-frame" key={reset}>
              {Sample ? <Sample /> : <Demo name={name} />}
            </div>
          </TabsPanel>
          <TabsPanel tabs={tabs} value="code" className="mt-3">
            <CodeBlock code={code} language="example.tsx" />
          </TabsPanel>
        </section>
        <h2 id="install">安装</h2>
        <Install installation={installation} entry={entry} />
        <h2 id="usage">使用方法</h2>
        <p>
          {local ? (
            <>
              从本地文件导入。若修改了 <code>components.json</code> 中的 <code>aliases.ui</code>
              ，请同步调整示例中的导入路径。
            </>
          ) : entry.parts === '' ? (
            '从无样式入口导入，挂载位置由调用方指定。'
          ) : (
            <>
              在应用入口引入一次样式。需要自定义主题时，查看<a href="#themes">主题配置</a>。
            </>
          )}
        </p>
        <CodeBlock
          code={
            (local || entry.parts === '' ? '' : "import '@kingne/ui-engine-react/styles.css';\n") +
            imports
          }
          language="tsx"
        />
        <CodeBlock
          className="mt-3"
          code={code.slice(code.indexOf('export default'))}
          language="tsx"
        />
        <h2 id="examples">更多示例</h2>
        <div className="single-example">
          <Demo name={name} />
        </div>
        <h2 id="api">API 参考</h2>
        <ApiTable props={docs?.props[name] ?? []} />
        <nav className="doc-neighbors" aria-label="相邻组件">
          {previous && <a href={`#${slug(previous.name)}`}>← {previous.name}</a>}
          {next && (
            <a className="ml-auto" href={`#${slug(next.name)}`}>
              {next.name} →
            </a>
          )}
        </nav>
      </article>
      <nav className="doc-contents" aria-label="本页目录">
        <strong>本页目录</strong>
        {sections.map(([id, label]) => (
          <a key={id} href={`#${slug(name)}/${id}`}>
            {label}
          </a>
        ))}
      </nav>
    </div>
  );
}

export function Guide() {
  const installation = useInstallation();
  return (
    <article className="doc-article max-w-3xl">
      <h1>快速开始</h1>
      <p>
        在 React 19 和 React DOM 19 项目中，用 shadcn CLI
        添加可编辑的组件源码，或安装带有预编译样式的 npm 包。
      </p>
      <h2>选择安装方式</h2>
      <Install installation={installation} />
      {installation.tabs.value === 'shadcn' ? (
        <>
          <h2>使用本地组件</h2>
          <p>
            CLI 将源码写入 <code>aliases.ui</code> 指定目录下的 <code>ui-engine</code>{' '}
            文件夹，并安装所需依赖。组件沿用项目现有的主题变量，可直接编辑源码中的 Tailwind 类名。
            使用默认动画的组件会自动引入同目录下的动画样式。
          </p>
          <CodeBlock
            language="SaveButton.tsx"
            code={`'use client';

import { Button } from '@/components/ui/ui-engine/button';

export default function SaveButton() {
  return <Button onClick={() => alert('已保存')}>保存更改</Button>;
}`}
          />
          <h2>使用命名空间（可选）</h2>
          <p>
            需要经常添加组件时，将 <code>@ui-engine</code> 合并到项目 <code>components.json</code>{' '}
            的<code>registries</code> 字段，保留原有配置。
          </p>
          <CodeBlock
            language="components.json"
            code={JSON.stringify(
              { registries: { '@ui-engine': `${installation.registry}{name}.json` } },
              null,
              2,
            )}
          />
          <p>
            之后可以直接按名称添加组件，例如<a href="#date-picker">日期选择器</a>。
          </p>
          <CodeBlock language="终端" code="npx shadcn@latest add @ui-engine/date-picker" />
          <p>命名空间配置跟随上方的安装地址。使用本地开发服务时，安装期间请保持服务运行。</p>
        </>
      ) : (
        <>
          <p>React 包自动安装 Core 和 DOM 两个依赖。使用预设样式时，无需另行配置 Tailwind CSS。</p>
          <h2>添加第一个组件</h2>
          <p>
            在应用入口或根布局中导入一次样式。下方示例可以直接放进项目，点击日期按钮即可验证浮层和键盘操作。
          </p>
          <CodeBlock
            language="Booking.tsx"
            code={`'use client';

import '@kingne/ui-engine-react/styles.css';
import { Button, DatePicker } from '@kingne/ui-engine-react/ui';

export default function Booking() {
  return (
    <form>
      <DatePicker label="到访日期" name="visit" />
      <Button type="submit">确认预约</Button>
    </form>
  );
}`}
          />
        </>
      )}
      <h2>npm 包入口</h2>
      <ul className="space-y-3 text-[15px] leading-7">
        <li>
          <code>@kingne/ui-engine-react/ui</code> 内置主题样式，可直接使用<a href="#button">按钮</a>
          、<a href="#calendar">日历</a>等组件。
        </li>
        <li>
          <code>@kingne/ui-engine-react</code> 提供无样式组件和交互
          Hook。通过参数把状态显式传给各部件，可参考<a href="#tabs/examples">标签页示例</a>。
        </li>
        <li>
          <code>@kingne/ui-engine-core</code> 提供可独立订阅的 Field
          和异步任务。使用这个入口时将它加入项目的直接依赖。
        </li>
      </ul>
      <h2>服务端渲染</h2>
      <p>
        让服务端和客户端第一次渲染使用相同的初始值。使用 React Server Components 时，把事件处理与
        Hook 放在标记了 <code>'use client'</code> 的模块。需要挂载到页面其他位置时，可以使用{' '}
        <a href="#portal">Portal</a>。
      </p>
      <h2>受控与非受控</h2>
      <p>
        在组件内部保存选择时使用 defaultValue。需要从外部同步时传入 value 和
        onValueChange。布尔组件使用 checked 或 pressed 这类语义化属性，具体名称见组件的 API 表格。
      </p>
      <StateExamples />
    </article>
  );
}

export function Themes(theme: Accent) {
  const [saved, setSaved] = useState(true);
  const accent = palettes[theme.accent] ?? palettes[0];
  return (
    <article className="doc-article max-w-3xl">
      <h1>主题与样式</h1>
      <p>预设组件使用 CSS 变量。选一种主色，查看按钮和开关的变化，再把对应颜色复制到项目中。</p>
      <div className="theme-preview">
        <AccentPicker {...theme} />
        <div className="flex flex-wrap items-center gap-4">
          <Button onClick={() => setSaved(!saved)}>{saved ? '已收藏' : '收藏页面'}</Button>
          <Button variant="outline" onClick={() => setSaved(false)}>
            重置
          </Button>
          <Switch aria-label="收藏页面" checked={saved} onCheckedChange={setSaved} />
        </div>
      </div>
      <h2>覆盖主题变量</h2>
      <p>
        将下面的样式放在组件库样式之后。使用深色主题时，在 html 上添加 dark 类，挂载到 body
        的浮层也会继承主题。
      </p>
      <CodeBlock
        language="theme.css"
        code={`:root {
  --primary: ${accent[1]};
  --primary-foreground: #ffffff;
}

.dark {
  --primary: ${accent[2]};
  --primary-foreground: #17171b;
}`}
      />
      <h2>接入已有样式系统</h2>
      <p>
        预编译样式包含 Tailwind
        Preflight。项目已有基础重置时，可从无样式入口导入，直接为原生结构设置
        className，或通过状态属性编写选择器。
      </p>
      <CodeBlock
        language="css"
        code={`button[aria-pressed="true"] {
  background: var(--primary);
  color: var(--primary-foreground);
}`}
      />
      <h2>动画与减少动态效果</h2>
      <p>
        支持动画的组件通过 data-ui-motion 声明效果。传入 none
        可以关闭默认动画。系统启用减少动态效果时，组件仍保留键盘操作和焦点管理。
      </p>
      <CodeBlock language="tsx" code={'<Button data-ui-motion="none">保存更改</Button>'} />
    </article>
  );
}
