import { isTime } from '../time-input/use-time-input';
import {
  available,
  firstStep,
  formatTime,
  type TimeRules,
  toSeconds,
} from '../time-picker/time-slots';

export type TimeRange = readonly [start: string, end: string];

export function validRange(value: TimeRange) {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    isTime(value[0]) &&
    value[0].length <= 8 &&
    isTime(value[1]) &&
    value[1].length <= 8
  );
}

export function overnight([start, end]: TimeRange) {
  return toSeconds(end) < toSeconds(start);
}

// Inspect only the stepped times in [start, stop) on this calendar day.
export function hasDisabledTime(start: number, stop: number, rules: TimeRules) {
  const { min, max, step, showSeconds, isTimeDisabled } = rules;
  if (!isTimeDisabled) return false;
  const overnight = min > max;
  const lower = overnight ? start : Math.max(start, min);
  const upper = overnight ? stop : Math.min(stop, max + 1);
  for (let t = firstStep(lower, rules); t < upper; t += step) {
    if (overnight && t > max && t < min) {
      t = min;
      if (t >= upper) break;
    }
    if (isTimeDisabled(formatTime(t, showSeconds))) return true;
  }
  return false;
}

export function rangeAvailable(start: number, end: number, rules: TimeRules) {
  if (!available(start, rules) || !available(end, rules)) return false;

  const { min, max, step, showSeconds } = rules;
  // Compare positions within the allowed window. For 22:00–02:00, 01:00 follows 23:00.
  if (min > max) {
    const from = start < min ? start + 86400 : start;
    const to = end < min ? end + 86400 : end;
    if (from > to) return false;
  } else if (end < start && (min > 0 || max < (showSeconds ? 86399 : 86340))) {
    return false;
  }

  // TimePicker anchors each day's steps at min. Midnight may not be a step.
  const stop = end < start ? 86400 : end;
  if (hasDisabledTime(start + step, stop, rules)) return false;
  return end >= start || !hasDisabledTime(0, end, rules);
}
