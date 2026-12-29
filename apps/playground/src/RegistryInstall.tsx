import { CodeBlock } from '@kingne/ui-engine-react/ui';
import { useState } from 'react';
import registryPackage from '../../../registry/package.json';
import { type Entry, slug } from './catalog';

const official = new URL('r/', registryPackage.homepage).href;
const pinned = `https://cdn.jsdelivr.net/npm/${registryPackage.name}@${registryPackage.version}/r/`;

// A self-hosted site's path can contain shell metacharacters.
function argument(value: string) {
  return /^[\w:./@%~{}=-]+$/.test(value) ? value : `'${value.replace(/'/g, '%27')}'`;
}

export function RegistryInstall({ entry }: { entry?: Entry | undefined }) {
  const [base, setBase] = useState(official);
  const name = entry ? slug(entry.name) : 'button';
  const template = `${base}{name}.json`;
  const registration = `npx shadcn@latest registry add ${argument(`@ui-engine=${template}`)}`;

  return (
    <>
      {!entry && (
        <>
          <p>
            在 Tailwind CSS v4 项目根目录中初始化 shadcn。已有 <code>components.json</code>{' '}
            时跳过这一步。
          </p>
          <CodeBlock language="初始化项目" code="npx shadcn@latest init" />
        </>
      )}
      <details open={!entry} className="space-y-3">
        <summary className="cursor-pointer font-medium text-foreground hover:text-primary">
          首次使用 · 注册 @ui-engine
        </summary>
        <p>
          每个项目只需注册一次。保留 <code>{'{name}'}</code> 占位符，CLI 会将来源写入{' '}
          <code>components.json</code>。{entry && <a href="#guide">查看项目初始化步骤</a>}
        </p>
        <label className="flex flex-wrap items-center gap-2">
          Registry 来源
          <select
            className="max-w-full rounded-md border border-border bg-background px-2 py-1 text-foreground"
            defaultValue="official"
            onChange={({ currentTarget }) => {
              if (currentTarget.value === 'official') return setBase(official);
              if (currentTarget.value === 'cdn') return setBase(pinned);
              const site = new URL('./r/', currentTarget.ownerDocument.baseURI);
              setBase(site.origin + site.pathname);
            }}
          >
            <option value="official">官网 · 跟随更新</option>
            <option value="cdn">jsDelivr · 固定 v{registryPackage.version}</option>
            <option value="site">当前站点 · 自托管或本地开发</option>
          </select>
        </label>
        <CodeBlock language="注册来源" code={registration} />
        <details className="space-y-3">
          <summary className="cursor-pointer text-action">已有配置时如何切换来源</summary>
          <p>
            CLI 会跳过已注册的名称。切换来源时，只修改 <code>registries</code> 下的{' '}
            <code>@ui-engine</code>，保留其他配置和 <code>{'{name}'}</code> 占位符。
          </p>
          <CodeBlock
            language="components.json"
            code={JSON.stringify({ registries: { '@ui-engine': template } }, null, 2)}
          />
        </details>
      </details>
      <CodeBlock
        language={`添加 ${entry?.name ?? 'Button'}`}
        code={`npx shadcn@latest add @ui-engine/${name}`}
      />
      <details className="space-y-3">
        <summary className="cursor-pointer font-medium text-foreground hover:text-primary">
          免注册 · 从 URL 或 GitHub 直接安装
        </summary>
        <CodeBlock
          language="使用上方选择的来源"
          code={`npx shadcn@latest add ${argument(`${base}${name}.json`)}`}
        />
        <CodeBlock language="GitHub" code={`npx shadcn@latest add kingne/ui-engine/${name}`} />
      </details>
    </>
  );
}
