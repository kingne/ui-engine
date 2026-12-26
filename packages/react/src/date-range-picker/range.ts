import type { UseCalendarReturn } from '../calendar';
import { shiftDays } from '../calendar/dates';

export function interiorDatesAvailable(
  start: string,
  end: string,
  isDateDisabled?: (day: string) => boolean,
) {
  if (!isDateDisabled) return true;
  for (let day = shiftDays(start, 1); day < end; day = shiftDays(day, 1)) {
    if (isDateDisabled(day)) return false;
  }
  return true;
}

export function rangeSelection(calendar: UseCalendarReturn, start?: string, end?: string) {
  function isSelected(day: string) {
    if (day === start || day === end) return true;
    return !!start && !!end && start < day && day < end;
  }

  function getDayAttributes(day: string) {
    const selected = isSelected(day);
    return {
      ...calendar.getDayAttributes(day),
      'data-selected': selected ? '' : undefined,
      'data-range-start': day === start ? '' : undefined,
      'data-range-end': day === end ? '' : undefined,
      'data-in-range': selected && day !== start && day !== end ? '' : undefined,
    } as const;
  }
  return { isSelected, getDayAttributes };
}
