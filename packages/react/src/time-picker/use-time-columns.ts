'use client';

import { useRef } from 'react';
import type { TimeUnit } from './time-slots';

export function useTimeColumns(showSeconds: boolean) {
  const units: TimeUnit[] = showSeconds ? ['hour', 'minute', 'second'] : ['hour', 'minute'];

  const columns = useRef(new Map<TimeUnit, { element: HTMLDivElement; reveal: () => void }>());
  function focusColumn(unit: TimeUnit) {
    columns.current.get(unit)?.element.focus({ preventScroll: true });
  }

  return { units, columns, focusColumn };
}
