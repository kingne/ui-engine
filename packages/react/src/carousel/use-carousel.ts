'use client';

import { Field } from '@kingne/ui-engine-core';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { useFieldSubscription } from '../use-field';

export type CarouselTarget = 'previous' | 'next' | number;
export type CarouselSelection = {
  loop?: boolean;
  disabled?: boolean;
} & (
  | { index: number; defaultIndex?: never; onIndexChange: (index: number) => void }
  | { index?: never; defaultIndex?: number; onIndexChange?: (index: number) => void }
);

export type UseCarouselOptions = CarouselSelection & { count: number };

export function useCarousel(options: UseCarouselOptions) {
  const {
    count,
    index: controlled,
    defaultIndex = 0,
    loop = true,
    disabled = false,
    onIndexChange,
  } = options;
  if (!Number.isSafeInteger(count) || count < 0)
    throw new RangeError('Carousel count must be a non-negative integer');
  const [local] = useState(() => (controlled === undefined ? new Field(defaultIndex) : null));
  function read() {
    if (local && controlled === undefined) return local.get();
    if (!local && controlled !== undefined) return controlled;
    throw new Error('useCarousel cannot switch between controlled and uncontrolled modes');
  }
  const current = useSyncExternalStore(useFieldSubscription(local), read, read);
  if (!Number.isSafeInteger(current)) throw new RangeError('Carousel index must be an integer');
  function clamp(index: number) {
    return Math.min(count - 1, Math.max(0, index));
  }
  const index = clamp(current);
  // A shorter slide list can remove the active slide without a navigation event.
  useEffect(() => {
    if (local && current !== index && local.get() === current) local.set(index);
  }, [local, current, index]);

  function destination(from: number, target: CarouselTarget) {
    if (typeof target === 'number') return target;
    const next = from + (target === 'next' ? 1 : -1);
    return loop && count > 0 ? (next + count) % count : next;
  }
  function available(from: number, next: number) {
    return !disabled && Number.isInteger(next) && next >= 0 && next < count && next !== from;
  }
  function goTo(target: CarouselTarget) {
    const from = clamp(read());
    const next = destination(from, target);
    if (!available(from, next)) return;
    local?.set(next);
    onIndexChange?.(next);
  }
  function move(key: string, rtl = false) {
    if (disabled || count < 2) return false;
    if (key === 'Home') goTo(0);
    else if (key === 'End') goTo(count - 1);
    else if (key === 'ArrowRight') goTo(rtl ? 'previous' : 'next');
    else if (key === 'ArrowLeft') goTo(rtl ? 'next' : 'previous');
    else return false;
    return true;
  }
  return {
    index,
    count,
    disabled,
    loop,
    goTo,
    move,
    getSlideAttributes: (position: number) =>
      ({
        role: 'group',
        'aria-roledescription': '幻灯片',
        'aria-label': `${position + 1} / ${count}`,
        hidden: position !== index,
      }) as const,
    canGoTo: (target: CarouselTarget) => available(index, destination(index, target)),
    next: () => goTo('next'),
    previous: () => goTo('previous'),
  };
}

export type UseCarouselReturn = ReturnType<typeof useCarousel>;
