import { shiftDays } from '../calendar/dates';
import { interiorDatesAvailable } from '../date-range-picker/range';
import { type dateTimeLimits, isDateTime } from '../date-time-picker/date-time';
import { available, toSeconds } from '../time-picker/time-slots';
import { hasDisabledTime } from '../time-range-picker/range';

export type DateTimeRange = readonly [start: string, end: string];

export function orderedPair(value: DateTimeRange) {
  if (!Array.isArray(value) || value.length !== 2) return false;
  const [start, end] = value;
  if (
    typeof start !== 'string' ||
    typeof end !== 'string' ||
    !isDateTime(start) ||
    !isDateTime(end)
  )
    return false;
  const first = start.slice(0, 10);
  const last = end.slice(0, 10);
  return first === last ? toSeconds(start.slice(11)) <= toSeconds(end.slice(11)) : first < last;
}

// The two endpoints have explicit dates. A reversed clock on the same day stays invalid.
export function rangeIssue(
  range: DateTimeRange,
  limits: ReturnType<typeof dateTimeLimits>,
  isDateDisabled?: (day: string) => boolean,
) {
  if (!orderedPair(range)) return 'order';
  const first = range[0].slice(0, 10);
  const last = range[1].slice(0, 10);
  if (
    first < limits.firstDay ||
    last > limits.lastDay ||
    isDateDisabled?.(first) ||
    isDateDisabled?.(last) ||
    !interiorDatesAvailable(first, last, isDateDisabled)
  )
    return 'date';

  const start = toSeconds(range[0].slice(11));
  const end = toSeconds(range[1].slice(11));
  const firstRules = limits.forDay(first);
  if (!available(start, firstRules) || !available(end, limits.forDay(last))) return 'time';
  if (!firstRules.isTimeDisabled) return null;

  // Each natural day starts its own step grid. Only the endpoints have already been checked.
  for (let day = first; ; day = shiftDays(day, 1)) {
    const from = day === first ? start + firstRules.step : 0;
    const stop = day === last ? end : 86400;
    if (hasDisabledTime(from, stop, limits.forDay(day))) return 'time';
    if (day === last) return null;
  }
}
