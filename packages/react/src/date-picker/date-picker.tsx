'use client';

import { type ReactNode, useLayoutEffect, useRef } from 'react';
import { CalendarGrid, CalendarHeader, type CalendarStyles } from '../calendar';
import { PickerButton, type PickerTriggerProps } from '../picker-button';
import { PopoverContent } from '../popover';
import { Portal, type PortalProps } from '../portal';
import {
  type UseDatePickerOptions,
  type UseDatePickerReturn,
  useDatePicker,
} from './use-date-picker';

export type DatePickerTriggerProps = Omit<PickerTriggerProps, 'picker'> & {
  picker: UseDatePickerReturn;
};

export function DatePickerTrigger({
  picker,
  placeholder = '请选择日期',
  name,
  form,
  ...button
}: DatePickerTriggerProps) {
  return (
    <>
      <PickerButton {...button} picker={picker} form={form} text={picker.value || placeholder} />
      {name && (
        <input
          type="hidden"
          name={name}
          form={form}
          disabled={picker.calendar.disabled}
          value={picker.value}
        />
      )}
    </>
  );
}

export type DatePickerContentProps = CalendarStyles & {
  picker: UseDatePickerReturn;
  label: string;
  className?: string | undefined;
  clearClassName?: string | undefined;
  clearLabel?: string | undefined;
  ref?: React.Ref<HTMLDivElement> | undefined;
};

export function DatePickerContent(props: DatePickerContentProps) {
  return <DatePickerPanel {...props} />;
}

type DatePickerPanelProps = Omit<DatePickerContentProps, 'picker'> & {
  picker: Pick<UseDatePickerReturn, 'calendar' | 'popover' | 'clear'>;
  multiple?: boolean;
  children?: ReactNode;
};

export function DatePickerPanel({
  picker,
  multiple,
  children,
  label,
  headerClassName,
  gridClassName,
  dayClassName,
  clearLabel = '清空',
  clearClassName,
  'data-ui-motion': motion,
  ...panel
}: DatePickerPanelProps) {
  const { calendar, popover } = picker;
  const focused = useRef<HTMLElement | null>(null);
  // A rejected range can replace the focused month before Popover sees the close.
  useLayoutEffect(() => {
    const previous = focused.current;
    if (!previous || previous.isConnected) return;
    focused.current = null;
    const doc = previous.ownerDocument;
    if (doc.activeElement !== doc.body) return;
    if (popover.open) calendar.focusDay();
    else popover.trigger?.focus({ preventScroll: true });
  });

  return (
    <PopoverContent
      {...panel}
      popover={popover}
      aria-label={label}
      align="start"
      data-ui-motion={motion}
      onFocus={(event) => {
        if (event.target === event.currentTarget) calendar.focusDay();
        else focused.current = event.target;
      }}
      onBlur={(event) => {
        if (event.relatedTarget || event.target.isConnected) focused.current = null;
      }}
    >
      <CalendarHeader calendar={calendar} className={headerClassName} />
      <CalendarGrid
        calendar={calendar}
        aria-multiselectable={multiple}
        className={gridClassName}
        dayClassName={dayClassName}
      />
      {children}
      <button
        type="button"
        disabled={calendar.disabled || calendar.readOnly || !calendar.value}
        onClick={picker.clear}
        className={clearClassName}
      >
        {clearLabel}
      </button>
    </PopoverContent>
  );
}

export type DatePickerProps = UseDatePickerOptions &
  Omit<DatePickerContentProps, 'picker' | 'ref'> & {
    name?: string;
    form?: string;
    placeholder?: string;
    triggerClassName?: string | undefined;
    id?: string;
    ref?: React.Ref<HTMLButtonElement>;
    container?: PortalProps['container'];
  };

export function DatePicker(props: DatePickerProps) {
  const picker = useDatePicker(props);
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
    'data-ui-motion': motion,
  } = props;
  return (
    <>
      <DatePickerTrigger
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
        <DatePickerContent
          picker={picker}
          label={label}
          className={className}
          clearLabel={clearLabel}
          clearClassName={clearClassName}
          headerClassName={headerClassName}
          gridClassName={gridClassName}
          dayClassName={dayClassName}
          data-ui-motion={motion}
        />
      </Portal>
    </>
  );
}
