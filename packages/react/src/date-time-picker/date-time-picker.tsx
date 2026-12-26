'use client';

import { type ReactNode, useLayoutEffect, useRef } from 'react';
import { CalendarGrid, CalendarHeader, type CalendarStyles } from '../calendar';
import { PickerButton, type PickerTriggerProps } from '../picker-button';
import { PopoverContent } from '../popover';
import { Portal } from '../portal';
import type {
  TimePickerColumnProps,
  TimePickerContentProps,
  TimePickerProps,
} from '../time-picker';
import { TimePickerColumns } from '../time-picker/time-picker';
import {
  type UseDateTimePickerOptions,
  type UseDateTimePickerReturn,
  useDateTimePicker,
} from './use-date-time-picker';

export type DateTimePickerTriggerProps = Omit<PickerTriggerProps, 'picker'> & {
  picker: UseDateTimePickerReturn;
};

export function DateTimePickerTrigger({
  picker,
  placeholder = '请选择日期和时间',
  name,
  form,
  ...button
}: DateTimePickerTriggerProps) {
  const { value, disabled } = picker;
  return (
    <>
      <PickerButton
        {...button}
        picker={picker}
        form={form}
        text={value.replace('T', ' ') || placeholder}
      />
      {name && <input type="hidden" name={name} form={form} value={value} disabled={disabled} />}
    </>
  );
}

export type DateTimePickerContentProps = Omit<TimePickerContentProps, 'picker'> &
  CalendarStyles & {
    picker: UseDateTimePickerReturn;
  };

export function DateTimePickerContent({ picker, ...panel }: DateTimePickerContentProps) {
  const { calendar, disabled, view, day, time } = picker;
  const choosingDate = view === 'date';
  return (
    <DateTimePanel {...panel} picker={picker} canClear={!!picker.value} canConfirm={!!picker.draft}>
      <div data-date-time="">
        <button
          type="button"
          aria-label="选择日期"
          aria-description={day}
          aria-pressed={choosingDate}
          disabled={disabled}
          onClick={() => (choosingDate ? calendar.focusDay() : picker.showDate())}
        >
          <span>日期</span>
          {day || '请选择'}
        </button>
        <button
          type="button"
          aria-label="选择时间"
          aria-description={time}
          aria-pressed={!choosingDate}
          disabled={!picker.canShowTime}
          onClick={() => (choosingDate ? picker.showTime() : picker.focusColumn('hour'))}
        >
          <span>时间</span>
          {time || '—'}
        </button>
      </div>
      {!choosingDate && !time && <div role="status">当天没有可选时间，请更换日期</div>}
    </DateTimePanel>
  );
}

type DateTimePanelProps = Omit<DateTimePickerContentProps, 'picker'> & {
  picker: TimePickerColumnProps['picker'] &
    Pick<UseDateTimePickerReturn, 'calendar' | 'popover' | 'view' | 'clear'>;
  children: ReactNode;
  canClear: boolean;
  canConfirm: boolean;
  endpoint?: 'start' | 'end';
  onColumnEnter?: () => void;
};

export function DateTimePanel({
  children,
  canClear,
  canConfirm,
  endpoint,
  onColumnEnter,
  picker,
  label,
  columnClassName,
  optionClassName,
  headerClassName,
  gridClassName,
  dayClassName,
  clearLabel = '清空',
  confirmLabel = '确定',
  ...panel
}: DateTimePanelProps) {
  const { calendar, popover, disabled, readOnly, view } = picker;
  const choosingDate = view === 'date';
  const focused = useRef<HTMLElement | null>(null);
  const previous = useRef({ view, endpoint });
  function focusView() {
    if (choosingDate) calendar.focusDay();
    else {
      for (const list of picker.columns.current.values()) list.reveal();
      picker.focusColumn('hour');
    }
  }

  // A view change can unmount the focused day or column before Popover restores focus.
  useLayoutEffect(() => {
    const switched = previous.current.view !== view || previous.current.endpoint !== endpoint;
    previous.current = { view, endpoint };
    const old = focused.current;
    const lost =
      old && !old.isConnected && old.ownerDocument.activeElement === old.ownerDocument.body;
    if (lost) focused.current = null;
    if (popover.open && popover.trigger && (switched || lost)) focusView();
    else if (lost && !popover.open) popover.trigger?.focus({ preventScroll: true });
  });

  return (
    <PopoverContent
      {...panel}
      popover={popover}
      aria-label={label}
      align="start"
      onFocus={(event) => {
        if (event.target === event.currentTarget) focusView();
        else focused.current = event.target;
      }}
      onBlur={(event) => {
        if (event.relatedTarget || event.target.isConnected) focused.current = null;
      }}
    >
      {children}
      {choosingDate ? (
        <>
          <CalendarHeader calendar={calendar} className={headerClassName} />
          <CalendarGrid
            aria-multiselectable={endpoint ? true : undefined}
            calendar={calendar}
            className={gridClassName}
            dayClassName={dayClassName}
          />
        </>
      ) : (
        <TimePickerColumns
          picker={picker}
          onEnter={onColumnEnter}
          columnClassName={columnClassName}
          optionClassName={optionClassName}
        />
      )}
      <div data-time-actions="">
        <button type="button" disabled={disabled || readOnly || !canClear} onClick={picker.clear}>
          {clearLabel}
        </button>
        <button
          type="button"
          disabled={disabled || readOnly || !canConfirm}
          onClick={picker.confirm}
        >
          {confirmLabel}
        </button>
      </div>
    </PopoverContent>
  );
}

export type DateTimePickerProps = UseDateTimePickerOptions &
  Omit<DateTimePickerContentProps, 'picker' | 'ref'> &
  Pick<
    TimePickerProps,
    'id' | 'name' | 'form' | 'placeholder' | 'ref' | 'triggerClassName' | 'container'
  >;

export function DateTimePicker(props: DateTimePickerProps) {
  const picker = useDateTimePicker(props);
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
      <DateTimePickerTrigger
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
        <DateTimePickerContent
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
