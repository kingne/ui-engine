import { DialogClose, DialogContent, DialogTrigger, useDialog } from '@kingne/ui-engine-react';
import { Button, EmptyState } from '@kingne/ui-engine-react/ui';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { entries, groups, slug } from './catalog';
import { Detail, type Documentation, Guide, Themes } from './Docs';
import { Demo } from './examples';
import { Home } from './Home';
import { Preview } from './Preview';
import { StateExamples } from './StateExamples';

const paths = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  moon: 'M21 13a9 9 0 1 1-10-10 7.5 7.5 0 0 0 10 10Z',
  sun: 'M16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M6 6l12 12M6 18 18 6',
  arrow: 'M6 18 18 6M7 6h11v11',
  copy: 'M9 9h12v12H9z M5 15H3V3h12v2',
  check: 'M4 12l5 5L20 6',
  left: 'M20 12H4m7-7-7 7 7 7',
  right: 'M4 12h16m-7-7 7 7-7 7',
  book: 'M4 4h6l2 2 2-2h6v16h-6l-2 1-2-1H4ZM12 6v15',
  layers: 'M12 2 2 7l10 5 10-5-10-5ZM2 12l10 5 10-5M2 17l10 5 10-5',
};
function Icon({ name, size = 18 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}

const homeURL = '#home';
const pages = [
  { id: 'guide', icon: 'book', label: '快速开始' },
  { id: 'overview', icon: 'grid', label: '组件总览' },
  { id: 'themes', icon: 'sun', label: '主题与样式' },
  { id: 'playground', icon: 'layers', label: '全部示例' },
] as const;

function Sidebar({ page, close }: { page: string; close: () => void }) {
  return (
    <nav aria-label="组件目录" className="catalog-list">
      {pages.map(({ id, icon, label }) => (
        <a key={id} href={`#${id}`} aria-current={page === id ? 'page' : undefined} onClick={close}>
          <Icon name={icon} size={16} />
          {label}
        </a>
      ))}
      {groups.map((group, index) => (
        <div key={group.title}>
          <a className="category" href={`#group-${index}`} onClick={close}>
            {group.title}
            <span>{group.items.length}</span>
          </a>
          {group.items.map(({ name, title }) => (
            <a
              key={name}
              href={`#${slug(name)}`}
              onClick={close}
              aria-current={page === slug(name) ? 'page' : undefined}
            >
              {name} <span>{title}</span>
            </a>
          ))}
        </div>
      ))}
    </nav>
  );
}

function Overview({
  search,
  groupIndex,
  reset,
}: {
  search: string;
  groupIndex: number;
  reset: () => void;
}) {
  const selected = groups[groupIndex];
  const query = search.trim().toLowerCase();
  const visible = groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        query
          ? [item.title, item.name, slug(item.name), group.title].some((word) =>
              word.toLowerCase().includes(query),
            )
          : !selected || group === selected,
      ),
    }))
    .filter((group) => group.items.length);
  const count = visible.reduce((total, group) => total + group.items.length, 0);
  return (
    <>
      <div className="overview-banner">
        <div className="relative z-1">
          <h1 className="flex items-center gap-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            {query ? '搜索结果' : (selected?.title ?? '组件总览')}
            <span className="rounded-full bg-primary/9 px-2.5 py-1 font-mono text-sm font-medium text-primary">
              {count}
            </span>
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-[15px]">
            {query
              ? `与“${search.trim()}”相关的组件`
              : '适用于 React 19 的可组合组件。查看交互示例，复制代码即可使用。'}
          </p>
        </div>
        <img
          alt=""
          src="./assembly.svg"
          width="306"
          height="150"
          className="pointer-events-none absolute right-0 hidden xl:block"
        />
      </div>
      {count === 0 && (
        <EmptyState
          title="没有匹配的组件"
          description="试试组件的中文名、英文名或分类。"
          icon={<Icon name="search" size={22} />}
        >
          <Button variant="outline" onClick={reset}>
            清空搜索
          </Button>
        </EmptyState>
      )}
      {visible.map((group) => (
        <section className="mb-10" key={group.title}>
          {(!selected || query) && (
            <h2 className="mb-4 flex items-center gap-3 text-lg font-semibold">
              {group.title}
              <span className="text-sm font-normal text-muted-foreground">
                {String(group.items.length).padStart(2, '0')}
              </span>
            </h2>
          )}
          <div className="showcase-grid">
            {group.items.map((item) => (
              <article className="showcase" key={item.name}>
                <div className="swatch" aria-hidden="true" inert>
                  <Preview name={item.name} />
                </div>
                <h3>
                  <a href={`#${slug(item.name)}`} onClick={reset}>
                    {item.name}
                    <span>{item.title}</span>
                    <Icon name="arrow" size={16} />
                  </a>
                </h3>
              </article>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

function AllExamples() {
  return (
    <>
      <h1 className="text-3xl font-semibold">全部示例</h1>
      {entries.map((entry) => (
        <div className="all-example mt-9" key={entry.name}>
          <h2 className="mb-4 text-2xl font-semibold">
            <a className="hover:text-primary" href={`#${slug(entry.name)}`}>
              {entry.name}{' '}
              <span className="text-base font-normal text-muted-foreground">{entry.title}</span>
            </a>
          </h2>
          <div className="single-example">
            <Demo name={entry.name} />
          </div>
        </div>
      ))}
      <StateExamples />
    </>
  );
}

export default function App({ docs }: { docs?: Documentation }) {
  const [route, setRoute] = useState('home');
  const [page = 'home'] = route.split('/');
  const [accent, setAccent] = useState(0);
  const [search, setSearch] = useState('');
  const [dark, setDark] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const main = useRef<HTMLElement>(null);
  const sidebar = useRef<HTMLElement>(null);
  const menu = useDialog();
  const entry = entries.find((item) => slug(item.name) === page);
  const groupIndex = groups.findIndex((_, i) => page === `group-${i}`);
  const active = search.trim() ? 'search' : page;
  useLayoutEffect(() => {
    setRoute(window.location.hash.slice(1) || 'home');
    try {
      setDark(window.localStorage.getItem('ui-engine-theme') === 'dark');
    } catch {
      // A sandboxed preview can block storage.
    }
  }, []);
  useEffect(() => {
    function navigate() {
      setRoute(window.location.hash.slice(1) || 'home');
      setSearch('');
      main.current?.focus({ preventScroll: true });
    }
    function shortcut(event: KeyboardEvent) {
      if (event.defaultPrevented || document.querySelector('dialog[open]')) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        input.current?.focus();
        input.current?.select();
      }
    }
    window.addEventListener('hashchange', navigate);
    window.addEventListener('keydown', shortcut);
    return () => {
      window.removeEventListener('hashchange', navigate);
      window.removeEventListener('keydown', shortcut);
    };
  }, []);
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);
  function toggleTheme() {
    setDark(!dark);
    try {
      window.localStorage.setItem('ui-engine-theme', dark ? 'light' : 'dark');
    } catch {
      // The in-memory preference still works in private windows.
    }
  }
  const directory = pages.find((item) => item.id === page);
  const topPage = active === 'search' || entry || groupIndex !== -1 ? 'overview' : page;
  const home = active === 'home';
  useLayoutEffect(() => {
    const section = route.split('/')[1];
    const target = section && document.getElementById(section);
    if (target) target.scrollIntoView?.({ block: 'start' });
    else document.documentElement.scrollTop = 0;
  }, [route]);
  useEffect(() => {
    document.title = `${entry?.name ?? directory?.label ?? groups[groupIndex]?.title ?? 'React 组件库与开发文档'} · UI Engine`;
    sidebar.current?.querySelector('[aria-current="page"]')?.scrollIntoView?.({ block: 'nearest' });
  }, [entry, directory, groupIndex]);

  function closeMenu() {
    menu.close();
    setSearch('');
  }
  const nav = <Sidebar page={active} close={closeMenu} />;
  return (
    <>
      <button
        type="button"
        className="sr-only focus:not-sr-only"
        onClick={() => main.current?.focus()}
      >
        跳到主要内容
      </button>
      <header className="library-header">
        <div className="library-width flex h-16 items-center gap-3 sm:gap-6">
          <DialogTrigger className="icon-button lg:hidden" dialog={menu} aria-label="打开目录">
            <Icon name="menu" />
          </DialogTrigger>
          <a
            href={homeURL}
            aria-label="UI Engine"
            className="flex shrink-0 items-center gap-2.5"
            onClick={closeMenu}
          >
            <svg
              width="27"
              height="27"
              viewBox="0 0 28 28"
              className="fill-primary"
              aria-hidden="true"
            >
              <path d="M14 1 28 8 14 15 0 8ZM0 14l3.5-1.75L14 17.5l10.5-5.25L28 14l-14 7ZM0 20l3.5-1.75L14 23.5l10.5-5.25L28 20l-14 7Z" />
            </svg>
            <strong className="text-lg tracking-tight max-sm:hidden">UI Engine</strong>
          </a>
          <nav aria-label="主导航" className="top-links hidden sm:flex">
            {pages.map(({ id }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={closeMenu}
                aria-current={id === topPage ? 'page' : undefined}
              >
                {{ guide: '文档', overview: '组件', themes: '主题', playground: '示例' }[id]}
              </a>
            ))}
          </nav>
          <div className="catalog-search">
            <Icon name="search" size={17} />
            <input
              type="search"
              ref={input}
              value={search}
              placeholder="搜索组件…"
              aria-label="搜索组件"
              onChange={(event) => {
                setSearch(event.target.value);
                document.documentElement.scrollTop = 0;
              }}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return;
                if (event.key === 'Escape') {
                  setSearch('');
                  input.current?.blur();
                }
                if (event.key === 'Enter' && search.trim())
                  main.current?.querySelector<HTMLAnchorElement>('.showcase h3 a')?.click();
              }}
            />
            {!search && <kbd className="hidden md:block">⌘ K</kbd>}
          </div>
          <button
            className="icon-button"
            type="button"
            aria-label={dark ? '切换浅色模式' : '切换深色模式'}
            onClick={toggleTheme}
          >
            <Icon name={dark ? 'sun' : 'moon'} size={20} />
          </button>
        </div>
      </header>
      <DialogContent dialog={menu} aria-label="组件目录" className="mobile-nav">
        <div className="flex items-center justify-between px-5 pt-4">
          <strong>UI Engine</strong>
          <DialogClose className="icon-button" aria-label="关闭目录" dialog={menu}>
            <Icon name="close" />
          </DialogClose>
        </div>
        {nav}
      </DialogContent>
      <div className={home ? undefined : 'library-width library-layout'}>
        {!home && (
          <aside ref={sidebar} className="hidden lg:block">
            {nav}
          </aside>
        )}
        <main id="content" ref={main} tabIndex={-1} className="min-w-0 pb-20 outline-none">
          {home ? (
            <Home accent={accent} setAccent={setAccent} />
          ) : active === 'themes' ? (
            <Themes accent={accent} setAccent={setAccent} />
          ) : active === 'guide' ? (
            <Guide />
          ) : active === 'playground' ? (
            <AllExamples />
          ) : entry && active !== 'search' ? (
            <Detail entry={entry} docs={docs} key={entry.name} />
          ) : (
            <Overview
              groupIndex={groupIndex}
              search={search}
              reset={() => {
                setSearch('');
                main.current?.focus();
              }}
            />
          )}
        </main>
      </div>
      <footer className="library-width flex flex-wrap items-center gap-5 border-t border-border py-7 text-sm text-muted-foreground">
        <a className="mr-auto font-semibold tracking-tight text-foreground" href={homeURL}>
          UI Engine
        </a>
        <a href="#guide">快速开始</a>
        <a href="#overview">组件目录</a>
        <a href="https://github.com/kingne/ui-engine">GitHub ↗</a>
        <a href="https://www.npmjs.com/package/@kingne/ui-engine-react">npm ↗</a>
      </footer>
    </>
  );
}
