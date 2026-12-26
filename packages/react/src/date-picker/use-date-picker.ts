'use client';

import { useLayoutEffect } from 'react';
import { type UseCalendarOptions, useCalendar } from '../calendar';
import { type UsePopoverOptions, usePopover } from '../popover';

export type UseDatePickerOptions = UseCalendarOptions & UsePopoverOptions;

export function useDatePicker(options: UseDatePickerOptions = {}) {
  const calendar = useCalendar(options);
  const popover = usePopover(options);
  const { open, close } = popover;
  const { returnToSelection } = calendar;

  // A new visit starts on the selected day, even after browsing without selecting.
  useLayoutEffect(() => {
    if (!open) returnToSelection();
  }, [open, returnToSelection]);

  function select(day: string) {
    if (!calendar.select(day)) return false;
    close();
    return true;
  }

  function clear() {
    if (calendar.disabled || calendar.readOnly) return;
    calendar.clear();
    close();
  }

  function reset() {
    calendar.reset();
    close();
  }

  return {
    calendar: { ...calendar, select },
    popover,
    value: calendar.value,
    open,
    select,
    clear,
    reset,
  };
}
export type UseDatePickerReturn = ReturnType<typeof useDatePicker>;
