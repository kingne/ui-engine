'use client';

import type { DatePickerContentProps, DatePickerTriggerProps } from '../date-picker';
import { DatePickerPanel } from '../date-picker/date-picker';
import { PickerButton } from '../picker-button';
import { Portal, type PortalProps } from '../portal';
import {
  type UseDateRangePickerOptions,
  type UseDateRangePickerReturn,
  useDateRangePicker,
} from './use-date-range-picker';

export type DateRangePickerTriggerProps = Omit<DatePickerTriggerProps, 'picker'> & {
  picker: UseDateRangePickerReturn;
};

export function DateRangePickerTrigger({
  picker,
  name,
  form,
  placeholder = '请选择日期范围',
  ...button
}: DateRangePickerTriggerProps) {
  const { value, calendar } = picker;
  return (
    <>
      <PickerButton
        {...button}
        picker={picker}
        form={form}
        text={value ? value.join(' 至 ') : placeholder}
      />
      {name && value && (
        <>
          <input
            type="hidden"
            name={name}
            form={form}
            disabled={calendar.disabled}
            value={value[0]}
          />
          <input
            type="hidden"
            name={name}
            form={form}
            disabled={calendar.disabled}
            value={value[1]}
          />
        </>
      )}
    </>
  );
}

export type DateRangePickerContentProps = Omit<DatePickerContentProps, 'picker'> & {
  picker: UseDateRangePickerReturn;
  statusClassName?: string | undefined;
  shortcutsClassName?: string | undefined;
};

export function DateRangePickerContent({
  picker,
  statusClassName,
  shortcutsClassName,
  ...panel
}: DateRangePickerContentProps) {
  const { pendingStart, blocked, shortcuts, calendar } = picker;
  return (
    <DatePickerPanel {...panel} picker={picker} multiple>
      {!(calendar.disabled || calendar.readOnly) && (
        <p role="status" className={statusClassName} data-blocked={blocked ? '' : undefined}>
          {blocked
            ? '范围内有禁用日期，请重选结束日期'
            : pendingStart
              ? `起点 ${pendingStart}，请选择结束日期`
              : '请选择开始日期'}
        </p>
      )}
      {shortcuts.length > 0 && (
        <div className={shortcutsClassName}>
          {shortcuts.map((shortcut) => (
            <button
              type="button"
              key={shortcut.label}
              disabled={shortcut.disabled || !picker.canSelectRange(shortcut.value)}
              onClick={() => picker.selectRange(shortcut.value)}
            >
              {shortcut.label}
            </button>
          ))}
        </div>
      )}
    </DatePickerPanel>
  );
}

export type DateRangePickerProps = UseDateRangePickerOptions &
  Omit<DateRangePickerContentProps, 'picker' | 'ref'> & {
    name?: string;
    form?: string;
    placeholder?: string;
    triggerClassName?: string | undefined;
    id?: string;
    ref?: React.Ref<HTMLButtonElement>;
    container?: PortalProps['container'];
  };

export function DateRangePicker(props: DateRangePickerProps) {
  const picker = useDateRangePicker(props);
  const {
    label,
    placeholder,
    ref,
    name,
    form,
    id,
    container,
    triggerClassName,
    className,
    clearLabel,
    headerClassName,
    gridClassName,
    dayClassName,
    clearClassName,
    statusClassName,
    shortcutsClassName,
    'data-ui-motion': motion,
  } = props;
  return (
    <>
      <DateRangePickerTrigger
        picker={picker}
        label={label}
        placeholder={placeholder}
        id={id}
        form={form}
        name={name}
        ref={ref}
        className={triggerClassName}
      />
      <Portal container={container}>
        <DateRangePickerContent
          picker={picker}
          label={label}
          className={className}
          clearLabel={clearLabel}
          clearClassName={clearClassName}
          headerClassName={headerClassName}
          gridClassName={gridClassName}
          dayClassName={dayClassName}
          statusClassName={statusClassName}
          shortcutsClassName={shortcutsClassName}
          data-ui-motion={motion}
        />
      </Portal>
    </>
  );
}
