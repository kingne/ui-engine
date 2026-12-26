'use client';

import { dayMs } from '../calendar/dates';
import type { DateTimePickerContentProps, DateTimePickerProps } from '../date-time-picker';
import { DateTimePanel } from '../date-time-picker/date-time-picker';
import { PickerButton, type PickerTriggerProps } from '../picker-button';
import { Portal } from '../portal';
import { toSeconds } from '../time-picker/time-slots';
import { durationLabel } from '../time-range-picker/duration-label';
import {
  type UseDateTimeRangePickerOptions,
  type UseDateTimeRangePickerReturn,
  useDateTimeRangePicker,
} from './use-date-time-range-picker';

export type DateTimeRangePickerTriggerProps = Omit<PickerTriggerProps, 'picker'> & {
  picker: UseDateTimeRangePickerReturn;
};

export function DateTimeRangePickerTrigger({
  picker,
  name,
  form,
  placeholder = '请选择日期时间范围',
  children,
  ...button
}: DateTimeRangePickerTriggerProps) {
  const { value, disabled } = picker;
  const start = value?.[0].replace('T', ' ');
  const end =
    value &&
    (value[0].slice(0, 10) === value[1].slice(0, 10)
      ? value[1].slice(11)
      : value[1].replace('T', ' '));
  const text = value ? `${start} 至 ${end}` : placeholder;
  return (
    <>
      <PickerButton {...button} picker={picker} text={text} form={form}>
        {children ??
          (value && (
            <span data-range-value="">
              <span>{start}</span> 至 <span>{end}</span>
            </span>
          ))}
      </PickerButton>
      {name && value && (
        <>
          <input type="hidden" name={name} form={form} value={value[0]} disabled={disabled} />
          <input type="hidden" name={name} form={form} value={value[1]} disabled={disabled} />
        </>
      )}
    </>
  );
}

export type DateTimeRangePickerContentProps = Omit<DateTimePickerContentProps, 'picker'> & {
  picker: UseDateTimeRangePickerReturn;
};

function statusText({ issue, start, end }: UseDateTimeRangePickerReturn) {
  if (issue === 'order') return '结束日期时间不能早于开始日期时间';
  if (issue === 'date') return '范围内有不可选日期，请调整日期';
  if (issue === 'time') return '范围内有不可选时间，请调整时段';
  if (issue === 'empty') return '当天没有可选时间，请更换日期';
  if (!start.day) return '请选择开始日期';
  if (!end.day) return '请选择结束日期';
  const days = (Date.parse(end.day) - Date.parse(start.day)) / dayMs;
  return durationLabel(days * 86400 + toSeconds(end.time) - toSeconds(start.time));
}

export function DateTimeRangePickerContent({ picker, ...panel }: DateTimeRangePickerContentProps) {
  const { active, view, disabled, draft, blocked } = picker;
  return (
    <DateTimePanel
      {...panel}
      picker={picker}
      endpoint={active}
      canClear={!!picker.value}
      canConfirm={!!draft && !blocked}
      onColumnEnter={() => {
        if (active === 'start' && picker.start.time) picker.setActive('end');
        else picker.confirm();
      }}
    >
      <div data-date-time-range="">
        {(['start', 'end'] as const).map((endpoint) => {
          const { day, time } = picker[endpoint];
          const label = endpoint === 'start' ? '开始' : '结束';
          const dateActive = active === endpoint && view === 'date';
          const timeActive = active === endpoint && view === 'time';
          return (
            <div key={endpoint}>
              <span>{label}</span>
              <button
                type="button"
                aria-label={`${label}日期`}
                aria-description={day}
                aria-pressed={dateActive}
                disabled={disabled}
                onClick={() =>
                  dateActive ? picker.calendar.focusDay() : picker.setActive(endpoint)
                }
              >
                {day || '选择日期'}
              </button>
              <button
                type="button"
                aria-label={`${label}时间`}
                aria-description={time}
                aria-pressed={timeActive}
                disabled={disabled || !day}
                onClick={() =>
                  timeActive ? picker.focusColumn('hour') : picker.setActive(endpoint, 'time')
                }
              >
                {time || '选择时间'}
              </button>
            </div>
          );
        })}
      </div>
      <div role="status" data-blocked={blocked ? '' : undefined}>
        {statusText(picker)}
      </div>
    </DateTimePanel>
  );
}

export type DateTimeRangePickerProps = UseDateTimeRangePickerOptions &
  Omit<DateTimeRangePickerContentProps, 'picker' | 'ref'> &
  Pick<
    DateTimePickerProps,
    'id' | 'name' | 'form' | 'placeholder' | 'ref' | 'triggerClassName' | 'container'
  >;

export function DateTimeRangePicker(props: DateTimeRangePickerProps) {
  const picker = useDateTimeRangePicker(props);
  const {
    label,
    name,
    form,
    id,
    ref,
    placeholder,
    triggerClassName,
    container,
    className,
    columnClassName,
    optionClassName,
    headerClassName,
    gridClassName,
    dayClassName,
    clearLabel,
    confirmLabel,
    'data-ui-motion': motion,
  } = props;
  return (
    <>
      <DateTimeRangePickerTrigger
        picker={picker}
        label={label}
        id={id}
        name={name}
        form={form}
        placeholder={placeholder}
        ref={ref}
        className={triggerClassName}
      />
      <Portal container={container}>
        <DateTimeRangePickerContent
          picker={picker}
          label={label}
          className={className}
          columnClassName={columnClassName}
          optionClassName={optionClassName}
          headerClassName={headerClassName}
          gridClassName={gridClassName}
          dayClassName={dayClassName}
          clearLabel={clearLabel}
          confirmLabel={confirmLabel}
          data-ui-motion={motion}
        />
      </Portal>
    </>
  );
}
