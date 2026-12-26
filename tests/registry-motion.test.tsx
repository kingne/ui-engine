import './dom';
import { test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  Switch as HeadlessSwitch,
  Tabs as HeadlessTabs,
  Toggle as HeadlessToggle,
  useTabs,
} from '@kingne/ui-engine-react';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Switch } from '../registry/ui/switch';
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTrigger } from '../registry/ui/tabs';
import { Toggle } from '../registry/ui/toggle';

const items = [{ value: 'one', label: 'One', content: 'Content' }];

function render(node: ReactNode) {
  const root = document.createElement('div');
  root.innerHTML = renderToStaticMarkup(node);
  return root;
}

function Parts({ motion }: { motion?: string }) {
  const tabs = useTabs({ items });
  const override = motion === undefined ? {} : { 'data-ui-motion': motion };
  return (
    <>
      <TabsList tabs={tabs} aria-label="Parts">
        <TabsTrigger tabs={tabs} value="one" {...override}>
          One
        </TabsTrigger>
        <TabsIndicator tabs={tabs} {...override} />
      </TabsList>
      <TabsPanel tabs={tabs} value="one" {...override}>
        Content
      </TabsPanel>
    </>
  );
}

test('registry components declare motion through attributes without adding animation classes', () => {
  const root = render(
    <>
      <Toggle />
      <Switch />
      <Tabs items={items} aria-label="Default" />
      <Parts />
    </>,
  );
  assert.deepEqual(
    Array.from(root.querySelectorAll('[data-ui-motion]'), (node) =>
      node.getAttribute('data-ui-motion'),
    ),
    ['colors', 'switch', 'tabs', 'colors', 'indicator', 'panel-enter'],
  );
  assert.ok(root.querySelector('[data-ui-motion="tabs"] > [role="tablist"] > [role="tab"]'));
  assert.ok(root.querySelector('[data-ui-motion="tabs"] > [role="tabpanel"]'));
  for (const node of root.querySelectorAll('[class]')) {
    assert.doesNotMatch(
      node.className,
      /(?:^|\s|:)(?:transition|animate|duration|ease|motion-safe|motion-reduce)-/,
    );
  }
});

test('none and custom motion overrides preserve caller classes and selected state', () => {
  for (const motion of ['none', 'custom-enter']) {
    const root = render(
      <>
        <Toggle defaultPressed data-ui-motion={motion} className="animate-custom" />
        <Switch defaultChecked data-ui-motion={motion} />
        <Tabs items={items} aria-label="Default" data-ui-motion={motion} />
        <Parts motion={motion} />
      </>,
    );
    const owners = root.querySelectorAll('[data-ui-motion]');
    assert.equal(owners.length, 6);
    for (const node of owners) assert.equal(node.getAttribute('data-ui-motion'), motion);
    assert.ok(root.querySelector('.animate-custom[aria-pressed="true"]'));
    assert.ok(root.querySelector('input:checked'));
    assert.equal(root.querySelectorAll('[role="tab"][aria-selected="true"]').length, 2);
    assert.equal(root.querySelectorAll('[role="tabpanel"]:not([hidden])').length, 2);
  }
});

test('headless controls and nested tabs do not opt into registry motion', () => {
  const root = render(
    <>
      <HeadlessToggle />
      <HeadlessSwitch />
      <Tabs
        aria-label="Outer"
        items={[
          {
            value: 'outer',
            label: 'Outer',
            content: <HeadlessTabs items={items} aria-label="Inner" />,
          },
        ]}
      />
    </>,
  );
  assert.equal(root.querySelectorAll('[data-ui-motion]').length, 1);
  assert.equal(root.querySelectorAll('[data-ui-motion="tabs"] > [role="tabpanel"]').length, 1);
  assert.equal(root.querySelectorAll('[role="tabpanel"]').length, 2);
});
