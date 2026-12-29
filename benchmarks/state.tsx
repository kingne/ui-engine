import assert from 'node:assert/strict';
import { Field } from '@kingne/ui-engine-core';
import { ToggleGroup, useTabs } from '@kingne/ui-engine-react';
import { renderToStaticMarkup } from 'react-dom/server';

// Measure complete workloads. Keep machine-dependent timing out of the test suite.
function measure(label: string, run: () => void) {
  for (let i = 0; i < 3; i++) run();
  const samples = Array.from({ length: 11 }, () => {
    const start = performance.now();
    run();
    return performance.now() - start;
  });
  samples.sort((a, b) => a - b);
  console.log(`${label}: ${samples[5]?.toFixed(3)} ms`);
}

function subscriptions(count: number) {
  const field = new Field(0);
  let calls = 0;
  const listener = () => {
    calls++;
    return undefined;
  };
  const off = Array.from({ length: count }, () => field.subscribe(listener));
  field.set(1);
  for (const unsubscribe of off) unsubscribe();
  field.set(2);
  assert.equal(calls, count);
}

function notifications(count: number, writes: number) {
  const field = new Field(0);
  let calls = 0;
  for (let i = 0; i < count; i++) {
    field.subscribe(() => {
      calls++;
    });
  }
  measure(`Field notify × ${writes} (${count} listeners)`, () => {
    calls = 0;
    for (let i = 1; i <= writes; i++) field.set(i);
    assert.equal(calls, count * writes);
  });
}

const items = Array.from({ length: 4096 }, (_, i) => ({
  value: `item-${i}`,
  label: `Item ${i}`,
  disabled: i % 8 === 7,
}));

function TabNavigation() {
  const tabs = useTabs({ items });
  let key = 'item-0';
  for (let i = 0; i < tabs.enabled.length; i++) {
    key = tabs.targetForKey(key, 'ArrowRight') ?? '';
  }
  return key;
}

console.log(`Node ${process.version}, ${process.env.NODE_ENV}, median of 11 runs`);
measure('Field subscribe + notify + unsubscribe × 4096', () => subscriptions(4096));
notifications(1, 100_000);
notifications(1024, 1000);
measure('Tabs index + full navigation (4096 options)', () => {
  assert.equal(renderToStaticMarkup(<TabNavigation />), 'item-0');
});
measure('ToggleGroup SSR (4096 options)', () => {
  const html = renderToStaticMarkup(<ToggleGroup label="Actions" items={items} />);
  assert.ok(html.includes('Item 4095'));
});
