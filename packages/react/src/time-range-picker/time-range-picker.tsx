'use client';

import { PickerButton, type PickerTriggerProps } from '../picker-button';
import { Portal } from '../portal';
import type { TimePickerContentProps, TimePickerProps } from '../time-picker';
import { TimePickerPanel } from '../time-picker/time-picker';
import { toSeconds } from '../time-picker/time-slots';
import { durationLabel } from './duration-label';
import { overnight } from './range';
import {
  type UseTimeRangePickerOptions,
  type UseTimeRangePickerReturn,
  useTimeRangePicker,
} from './use-time-range-picker';

export type TimeRangePickerTriggerProps = Omit<PickerTriggerProps, 'picker'> & {
  picker: UseTimeRangePickerReturn;
};

export function TimeRangePickerTrigger({
  picker,
  name,
  form,
  placeholder = '请选择时间范围',
  ...button
}: TimeRangePickerTriggerProps) {
  const { value, disabled } = picker;
  const text = value ? `${value[0]} 至 ${overnight(value) ? '次日 ' : ''}${value[1]}` : placeholder;
  return (
    <>
      <PickerButton {...button} picker={picker} form={form} text={text} />
      {name && value && (
        <>
          <input type="hidden" name={name} form={form} disabled={disabled} value={value[0]} />
          <input type="hidden" name={name} form={form} disabled={disabled} value={value[1]} />
        </>
      )}
    </>
  );
}

export type TimeRangePickerContentProps = Omit<TimePickerContentProps, 'picker'> & {
  picker: UseTimeRangePickerReturn;
};

export function TimeRangePickerContent({ picker, ...panel }: TimeRangePickerContentProps) {
  const { draft, active, blocked, disabled } = picker;
  const nextDay = draft && overnight(draft);

  function edit(endpoint: 'start' | 'end') {
    picker.setActive(endpoint);
    picker.focusColumn('hour');
  }

  return (
    <TimePickerPanel
      {...panel}
      picker={picker}
      canClear={!!picker.value}
      canConfirm={!!draft && !blocked}
      onColumnEnter={() => {
        if (active === 'start' && draft) edit('end');
        else picker.confirm();
      }}
    >
      <div data-time-ends="">
        <button
          type="button"
          aria-label="开始时间"
          aria-description={draft?.[0]}
          aria-pressed={active === 'start'}
          disabled={disabled || !draft}
          onClick={() => edit('start')}
        >
          <span>开始时间</span>
          {draft?.[0] ?? '—'}
        </button>
        <button
          type="button"
          aria-label="结束时间"
          aria-description={nextDay ? `次日 ${draft[1]}` : draft?.[1]}
          aria-pressed={active === 'end'}
          disabled={disabled || !draft}
          onClick={() => edit('end')}
        >
          <span>{nextDay ? '次日结束' : '结束时间'}</span>
          {draft?.[1] ?? '—'}
        </button>
      </div>
      <div role="status" data-time-status="" data-blocked={blocked ? '' : undefined}>
        {!draft
          ? '暂无可用时间'
          : blocked
            ? '范围内有不可用时间，请调整时段'
            : durationLabel((toSeconds(draft[1]) - toSeconds(draft[0]) + 86400) % 86400)}
      </div>
    </TimePickerPanel>
  );
}

export type TimeRangePickerProps = UseTimeRangePickerOptions &
  Omit<TimeRangePickerContentProps, 'picker' | 'ref'> &
  Pick<
    TimePickerProps,
    'id' | 'name' | 'form' | 'placeholder' | 'ref' | 'triggerClassName' | 'container'
  >;

export function TimeRangePicker(props: TimeRangePickerProps) {
  const picker = useTimeRangePicker(props);
  const {
    label,
    id,
    name,
    form,
    placeholder,
    ref,
    triggerClassName,
    container,
    className,
    columnClassName,
    optionClassName,
    clearLabel,
    confirmLabel,
    'data-ui-motion': motion,
  } = props;
  return (
    <>
      <TimeRangePickerTrigger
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
        <TimeRangePickerContent
          picker={picker}
          label={label}
          className={className}
          columnClassName={columnClassName}
          optionClassName={optionClassName}
          clearLabel={clearLabel}
          confirmLabel={confirmLabel}
          data-ui-motion={motion}
        />
      </Portal>
    </>
  );
}
