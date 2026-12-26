'use client';

import './animations.css';

import {
  Tabs as HeadlessTabs,
  TabsIndicator as HeadlessTabsIndicator,
  TabsList as HeadlessTabsList,
  TabsPanel as HeadlessTabsPanel,
  TabsTrigger as HeadlessTabsTrigger,
  type TabsIndicatorProps,
  type TabsListProps,
  type TabsPanelProps,
  type TabsProps,
  type TabsTriggerProps,
} from '@kingne/ui-engine-react';

const list = `flex max-w-full shrink-0 gap-1 self-start rounded-xl bg-muted p-1
  aria-[orientation=horizontal]:overflow-x-auto aria-[orientation=vertical]:flex-col`;
const trigger = `rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground
  enabled:cursor-pointer enabled:hover:text-foreground disabled:cursor-not-allowed disabled:opacity-45
  aria-selected:bg-background aria-selected:text-primary aria-selected:shadow-sm
  focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary`;
const panel = `min-w-0 flex-1 rounded-lg focus-visible:outline-2
  focus-visible:outline-offset-4 focus-visible:outline-primary`;

export function TabsList({ className = '', ...props }: TabsListProps) {
  return <HeadlessTabsList {...props} className={`${list} ${className}`} />;
}

export function TabsTrigger({ className = '', ...props }: TabsTriggerProps) {
  return (
    <HeadlessTabsTrigger data-ui-motion="colors" {...props} className={`${trigger} ${className}`} />
  );
}

export function TabsIndicator({ tabs, className = '', ...props }: TabsIndicatorProps) {
  const axis =
    tabs.orientation === 'vertical'
      ? 'start-0 top-0 w-0.5 h-(--tabs-indicator-size) translate-y-(--tabs-indicator-offset)'
      : 'left-0 bottom-0 h-0.5 w-(--tabs-indicator-size) translate-x-(--tabs-indicator-offset)';
  return (
    <HeadlessTabsIndicator
      data-ui-motion="indicator"
      {...props}
      key={tabs.orientation}
      tabs={tabs}
      className={`pointer-events-none absolute rounded-full bg-primary ${axis} ${className}`}
    />
  );
}

export function TabsPanel({ className = '', ...props }: TabsPanelProps) {
  return (
    <HeadlessTabsPanel
      data-ui-motion="panel-enter"
      {...props}
      className={`${panel} ${className}`}
    />
  );
}

export function Tabs({
  className = '',
  listClassName = '',
  tabClassName = '',
  panelClassName = '',
  ...props
}: TabsProps) {
  return (
    <HeadlessTabs
      data-ui-motion="tabs"
      {...props}
      className={`flex min-w-0 flex-col gap-4 data-[orientation=vertical]:flex-row ${className}`}
      listClassName={`${list} ${listClassName}`}
      tabClassName={`${trigger} ${tabClassName}`}
      panelClassName={`${panel} ${panelClassName}`}
    />
  );
}
