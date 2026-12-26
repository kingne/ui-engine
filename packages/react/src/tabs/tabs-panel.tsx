'use client';

import type { ComponentPropsWithRef } from 'react';
import type { UseTabsReturn } from './use-tabs';

export type TabsPanelProps = Omit<
  ComponentPropsWithRef<'div'>,
  'id' | 'role' | 'aria-labelledby' | 'tabIndex' | 'hidden'
> & {
  tabs: UseTabsReturn;
  value: string;
};

export function TabsPanel({ tabs, value, ...panel }: TabsPanelProps) {
  return <div {...panel} {...tabs.getPanelAttributes(value)} />;
}
