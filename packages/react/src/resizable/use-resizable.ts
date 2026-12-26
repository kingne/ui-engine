'use client';

import { useId } from 'react';
import { type UseSliderOptions, useSlider } from '../slider/use-slider';

export type UseResizableOptions = UseSliderOptions & { orientation?: 'horizontal' | 'vertical' };

export function useResizable(options: UseResizableOptions = {}) {
  const { min = 10, max = 90, orientation = 'horizontal' } = options;
  if (min < 0 || max > 100) throw new RangeError('Resizable percentages must be between 0 and 100');
  const { value, disabled, step, setValue, increment, decrement, reset } = useSlider({
    ...options,
    min,
    max,
  });
  const firstId = useId();
  const horizontal = orientation === 'horizontal';
  function move(key: string, rtl = false) {
    if (disabled) return false;
    const forward = horizontal ? (rtl ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown';
    const back = horizontal ? (rtl ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp';
    if (key === forward) increment();
    else if (key === back) decrement();
    else if (key === 'Home') setValue(min);
    else if (key === 'End') setValue(max);
    else return false;
    return true;
  }

  return {
    value,
    min,
    max,
    step,
    orientation,
    disabled,
    setValue,
    move,
    reset,
    firstId,
    style: { display: 'flex', flexDirection: horizontal ? 'row' : 'column' } as const,
    handleAttributes: {
      role: 'separator',
      tabIndex: disabled ? -1 : 0,
      'aria-orientation': horizontal ? 'vertical' : 'horizontal',
      'aria-controls': firstId,
      'aria-valuemin': min,
      'aria-valuemax': max,
      'aria-valuenow': value,
      'aria-valuetext': `${value}%`,
      'aria-disabled': disabled,
    } as const,
  };
}

export type UseResizableReturn = ReturnType<typeof useResizable>;
