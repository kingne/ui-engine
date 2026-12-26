import { isDate } from '../date-input/use-date-input';
import { isTime, validateTimeLimits } from '../time-input/use-time-input';
import { type TimeRules, timeRules, toSeconds } from '../time-picker/time-slots';
import type { UseDateTimePickerOptions } from './use-date-time-picker';

// Local calendar values never pass through Date or a time-zone conversion.
export function isDateTime(value: string) {
  return (
    (value.length === 16 || value.length === 19) &&
    value[10] === 'T' &&
    isDate(value.slice(0, 10)) &&
    isTime(value.slice(11))
  );
}

type LimitOptions = Pick<
  UseDateTimePickerOptions,
  'min' | 'max' | 'minTime' | 'maxTime' | 'step' | 'showSeconds' | 'isTimeDisabled'
>;

export function dateTimeLimits(options: LimitOptions, ...values: string[]) {
  const {
    min = '0001-01-01',
    max = '9999-12-31',
    minTime,
    maxTime,
    step,
    showSeconds,
    isTimeDisabled,
  } = options;
  if ((!isDate(min) && !isDateTime(min)) || (!isDate(max) && !isDateTime(max))) {
    throw new RangeError('DateTimePicker bounds must be dates or local date-times');
  }
  const firstDay = min.slice(0, 10);
  const lastDay = max.slice(0, 10);
  const firstTime = min.slice(11);
  const lastTime = max.slice(11);
  const start = firstTime ? toSeconds(firstTime) : 0;
  const end = lastTime ? toSeconds(lastTime) : 86399;
  if (firstDay > lastDay || (firstDay === lastDay && start > end)) {
    throw new RangeError('DateTimePicker requires min <= max');
  }
  validateTimeLimits(minTime, maxTime, step);
  const daily = timeRules({ min: minTime, max: maxTime, step, showSeconds }, [
    firstTime,
    lastTime,
    ...values.map((value) => value.slice(11)),
  ]);

  function forDay(day: string): TimeRules {
    return {
      ...daily,
      earliest: day === firstDay ? start : 0,
      latest: day === lastDay ? end : 86399,
      isTimeDisabled: isTimeDisabled && ((time) => isTimeDisabled(time, day)),
    };
  }

  return { firstDay, lastDay, showSeconds: daily.showSeconds, forDay };
}
