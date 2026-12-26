'use client';

import './animations.css';

import type { TabsIndicatorProps } from '@kingne/ui-engine-react';
import { useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { bindIndicatorMotion } from './animations/bind-indicator-motion';
import { TabsIndicator } from './tabs';

export function AnimatedTabsIndicator({
  ref,
  tabs,
  'data-ui-motion': motion = 'js',
  ...props
}: TabsIndicatorProps & { 'data-ui-motion'?: string }) {
  const element = useRef<HTMLSpanElement>(null);
  const { orientation } = tabs;
  // biome-ignore lint/correctness/useExhaustiveDependencies: TabsIndicator replaces the span when the axis changes.
  useImperativeHandle<HTMLSpanElement | null, HTMLSpanElement | null>(ref, () => element.current, [
    orientation,
  ]);
  useLayoutEffect(() => {
    if (motion === 'js') return bindIndicatorMotion(element.current, orientation);
  }, [motion, orientation]);

  return <TabsIndicator {...props} tabs={tabs} ref={element} data-ui-motion={motion} />;
}
