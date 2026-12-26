import assert from 'node:assert/strict';
import { trackTabsIndicator } from '@kingne/ui-engine-dom';
import { useTabs } from '@kingne/ui-engine-react';
import { renderToString } from 'react-dom/server';
import { animateElement } from '../../registry/animations/animate-element';
import { bindIndicatorMotion } from '../../registry/animations/bind-indicator-motion';
import { AnimatedTabsIndicator } from '../../registry/ui/animated-tabs-indicator';
import { TabsIndicator, TabsList, TabsTrigger } from '../../registry/ui/tabs';

const items = [{ value: 'first' }, { value: 'second' }];

function Group({ mode }: { mode: 'indicator' | 'js' | 'none' }) {
  const tabs = useTabs({ items, defaultValue: 'second' });
  return (
    <TabsList tabs={tabs} aria-label={mode}>
      {items.map(({ value }) => (
        <TabsTrigger key={value} tabs={tabs} value={value}>
          {value}
        </TabsTrigger>
      ))}
      {mode === 'js' ? (
        <AnimatedTabsIndicator tabs={tabs} />
      ) : (
        <TabsIndicator tabs={tabs} data-ui-motion={mode} />
      )}
    </TabsList>
  );
}

export function Indicators() {
  return (
    <>
      <Group mode="indicator" />
      <Group mode="js" />
      <Group mode="none" />
    </>
  );
}

// A separate process catches browser globals accessed during module evaluation or SSR.
if (import.meta.main) {
  assert.equal(typeof window, 'undefined');
  assert.equal(typeof document, 'undefined');
  assert.equal(trackTabsIndicator(null), undefined);
  assert.equal(bindIndicatorMotion(null, 'horizontal'), undefined);
  assert.equal(animateElement(null, [], 200), null);
  process.stdout.write(renderToString(<Indicators />));
}
