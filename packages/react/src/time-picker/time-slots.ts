export type TimeUnit = 'hour' | 'minute' | 'second';

export interface TimeRules {
  min: number;
  max: number;
  // Inclusive bounds for a partial day. These do not change the step base.
  earliest?: number;
  latest?: number;
  step: number;
  showSeconds: boolean;
  isTimeDisabled: ((time: string) => boolean) | undefined;
}

export function timeRules(
  options: {
    min?: string | undefined;
    max?: string | undefined;
    step?: number | 'any' | undefined;
    showSeconds?: boolean | undefined;
    isTimeDisabled?: (time: string) => boolean;
  },
  values: readonly string[],
): TimeRules {
  const { min = '00:00', max, step, isTimeDisabled } = options;
  const precision = [min, max, ...values];
  if (
    precision.some((text) => text && text.length > 8) ||
    (typeof step === 'number' && !Number.isSafeInteger(step))
  ) {
    throw new RangeError('TimePicker requires whole seconds');
  }
  const showSeconds =
    options.showSeconds ??
    (step === 'any' ||
      (step !== undefined && step % 60 !== 0) ||
      precision.some((text) => text?.length === 8));
  const increment = step === undefined || step === 'any' ? (showSeconds ? 1 : 60) : step;
  if (
    !showSeconds &&
    (increment % 60 !== 0 || precision.some((text) => text && toSeconds(text) % 60 !== 0))
  ) {
    throw new RangeError('TimePicker needs showSeconds for sub-minute times and steps');
  }
  return {
    min: toSeconds(min),
    max: max === undefined ? 86399 : toSeconds(max),
    step: increment,
    showSeconds,
    isTimeDisabled,
  };
}

const size = { hour: 3600, minute: 60, second: 1 };

export function toSeconds(time: string) {
  return Number(time.slice(0, 2)) * 3600 + Number(time.slice(3, 5)) * 60 + Number(time.slice(6));
}

function digits(value: number) {
  return String(value).padStart(2, '0');
}

export function formatTime(seconds: number, showSeconds: boolean) {
  const hours = digits(Math.floor(seconds / 3600));
  const minutes = digits(Math.floor(seconds / 60) % 60);
  return showSeconds ? `${hours}:${minutes}:${digits(seconds % 60)}` : `${hours}:${minutes}`;
}

export function available(time: number, rules: TimeRules) {
  const { min, max, earliest = 0, latest = 86399, step, showSeconds, isTimeDisabled } = rules;
  if (time < earliest || time > latest) return false;
  const inRange = min <= max ? time >= min && time <= max : time >= min || time <= max;
  return inRange && (time - min) % step === 0 && !isTimeDisabled?.(formatTime(time, showSeconds));
}

// Keep the same step base as TimeInput, including the part of an overnight range before min.
export function firstStep(start: number, { min, step }: TimeRules) {
  return min + Math.ceil((start - min) / step) * step;
}

function firstAvailable(start: number, end: number, rules: TimeRules) {
  const { min, max, earliest = 0, latest = 86399, step } = rules;
  const overnight = min > max;
  const lower = Math.max(start, earliest, overnight ? 0 : min);
  const upper = Math.min(end, latest + 1, overnight ? 86400 : max + 1);
  let time = firstStep(lower, rules);
  while (time < upper) {
    if (overnight && time > max && time < min) {
      time = min;
      continue;
    }
    if (!rules.isTimeDisabled?.(formatTime(time, rules.showSeconds))) return time;
    time += step;
  }
  return null;
}

export function initialTime(value: string, rules: TimeRules) {
  const time = toSeconds(value);
  if (value && available(time, rules)) return time;
  const late = firstAvailable(rules.min, 86400, rules);
  return late ?? (rules.min > rules.max ? firstAvailable(0, rules.max + 1, rules) : null);
}

// A column entry represents an interval. Preserve the lower units if possible.
export function timeOptions(unit: TimeUnit, current: number | null, rules: TimeRules) {
  if (unit === 'second' && !rules.showSeconds) return [];
  const width = size[unit];
  const count = unit === 'hour' ? 24 : 60;
  const time = current ?? rules.min;
  const base = time - (time % (count * width));
  // Keep 23 and 00 adjacent when navigating a night shift.
  const first = unit === 'hour' && rules.min > rules.max ? Math.floor(rules.min / width) : 0;
  const options = [];
  for (let i = 0; i < count; i++) {
    const value = (first + i) % count;
    const start = base + value * width;
    const end = start + width;
    if (firstStep(start, rules) >= end) continue;
    const preferred = start + (time % width);
    // A null current means the initial search already ruled out every time in the day.
    let next: number | null = null;
    if (current !== null) {
      next = available(preferred, rules) ? preferred : firstAvailable(start, end, rules);
    }
    options.push({
      value,
      label: digits(value),
      selected: current !== null && start <= current && current < end,
      disabled: next === null,
      next,
    });
  }
  return options;
}

export type TimeTarget = { value: number } | { key: string };

export function nextTime(
  unit: TimeUnit,
  current: number | null,
  target: TimeTarget,
  rules: TimeRules,
) {
  const options = timeOptions(unit, current, rules);
  if ('value' in target) return options.find((option) => option.value === target.value)?.next;
  const { key } = target;
  const enabled = options.filter((option) => !option.disabled);
  const index = enabled.findIndex((option) => option.selected);
  let position: number;
  if (key === 'Home') position = 0;
  else if (key === 'End') position = enabled.length - 1;
  else if (key === 'ArrowUp') position = index - 1;
  else if (key === 'ArrowDown') position = index + 1;
  else return;
  return enabled[position]?.next;
}
