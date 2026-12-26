'use client';

import type { ComponentPropsWithRef, ReactNode } from 'react';
import { type ListName, TabsList } from './tabs-list';
import { TabsPanel } from './tabs-panel';
import { TabsTrigger } from './tabs-trigger';
import { type TabOption, type UseTabsOptions, useTabs } from './use-tabs';

export interface TabItem extends TabOption {
  label: ReactNode;
  content: ReactNode;
}

export type TabsProps = UseTabsOptions<TabItem> &
  ListName &
  Omit<ComponentPropsWithRef<'div'>, 'children' | 'defaultValue'> & {
    listClassName?: string;
    tabClassName?: string;
    panelClassName?: string;
  };

export function Tabs(props: TabsProps) {
  const tabs = useTabs(props);
  const {
    items,
    value,
    defaultValue,
    onValueChange,
    orientation,
    activationMode,
    listClassName,
    tabClassName,
    panelClassName,
    'aria-label': label,
    'aria-labelledby': labelledBy,
    ...root
  } = props;
  const name = { 'aria-label': label, 'aria-labelledby': labelledBy } as ListName;

  return (
    <div {...root} data-orientation={tabs.orientation}>
      <TabsList tabs={tabs} className={listClassName} {...name}>
        {items.map((item) => (
          <TabsTrigger key={item.value} tabs={tabs} value={item.value} className={tabClassName}>
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.map((item) => (
        <TabsPanel key={item.value} tabs={tabs} value={item.value} className={panelClassName}>
          {item.content}
        </TabsPanel>
      ))}
    </div>
  );
}
