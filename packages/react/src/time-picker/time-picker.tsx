'use client';

import type { ReactNode, Ref } from 'react';
import { PickerButton, type PickerTriggerProps } from '../picker-button';
import { PopoverContent } from '../popover';
import { Portal, type PortalProps } from '../portal';
import { TimePickerColumn, type TimePickerColumnProps } from './time-picker-column';
import {
  type UseTimePickerOptions,
  type UseTimePickerReturn,
  useTimePicker,
} from './use-time-picker';

export type TimePickerTriggerProps = Omit<PickerTriggerProps, 'picker'> & {
  picker: UseTimePickerReturn;
};

export function TimePickerTrigger({
  picker,
  placeholder = '请选择时间',
  name,
  form,
  ...button
}: TimePickerTriggerProps) {
  return (
    <>
      <PickerButton {...button} picker={picker} form={form} text={picker.value || placeholder} />
      {name && (
        <input
          type="hidden"
          name={name}
          form={form}
          value={picker.value}
          disabled={picker.disabled}
        />
      )}
    </>
  );
}

export type TimePickerContentProps = {
  picker: UseTimePickerReturn;
  label: string;
  className?: string | undefined;
  columnClassName?: string | undefined;
  optionClassName?: string | undefined;
  clearLabel?: string | undefined;
  confirmLabel?: string | undefined;
  'data-ui-motion'?: string | undefined;
  ref?: Ref<HTMLDivElement>;
};

const headings = { hour: '时', minute: '分', second: '秒' };

type TimePickerColumnsProps = Pick<
  TimePickerContentProps,
  'columnClassName' | 'optionClassName'
> & {
  picker: TimePickerColumnProps['picker'];
  onEnter?: (() => void) | undefined;
};

export function TimePickerColumns({
  picker,
  columnClassName,
  optionClassName,
  onEnter,
}: TimePickerColumnsProps) {
  return (
    <div data-time-columns="">
      {picker.units.map((unit) => (
        <div key={unit}>
          <span aria-hidden="true">{headings[unit]}</span>
          <TimePickerColumn
            picker={picker}
            unit={unit}
            className={columnClassName}
            optionClassName={optionClassName}
            onEnter={onEnter}
          />
        </div>
      ))}
    </div>
  );
}

export function TimePickerContent({ picker, ...props }: TimePickerContentProps) {
  return (
    <TimePickerPanel
      {...props}
      picker={picker}
      canClear={!!picker.value}
      canConfirm={!!picker.draft}
    >
      <div data-time-preview="" aria-live="polite">
        {picker.draft || '暂无可用时间'}
      </div>
    </TimePickerPanel>
  );
}

type TimePickerPanelProps = Omit<TimePickerContentProps, 'picker'> & {
  picker: TimePickerColumnProps['picker'] & Pick<UseTimePickerReturn, 'popover' | 'clear'>;
  children: ReactNode;
  canClear: boolean;
  canConfirm: boolean;
  onColumnEnter?: () => void;
};

export function TimePickerPanel({
  picker,
  children,
  canClear,
  canConfirm,
  onColumnEnter,
  label,
  columnClassName,
  optionClassName,
  clearLabel = '清空',
  confirmLabel = '确定',
  ...panel
}: TimePickerPanelProps) {
  const { disabled, readOnly } = picker;
  return (
    <PopoverContent
      {...panel}
      popover={picker.popover}
      aria-label={label}
      align="start"
      onFocus={(event) => {
        if (event.target !== event.currentTarget) return;
        for (const list of picker.columns.current.values()) list.reveal();
        picker.focusColumn('hour');
      }}
    >
      {children}
      <TimePickerColumns
        picker={picker}
        columnClassName={columnClassName}
        optionClassName={optionClassName}
        onEnter={onColumnEnter}
      />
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

export type TimePickerProps = UseTimePickerOptions &
  Omit<TimePickerContentProps, 'picker' | 'ref'> & {
    id?: string;
    name?: string;
    form?: string;
    placeholder?: string;
    ref?: Ref<HTMLButtonElement>;
    triggerClassName?: string | undefined;
    container?: PortalProps['container'];
  };

export function TimePicker(props: TimePickerProps) {
  const picker = useTimePicker(props);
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
      <TimePickerTrigger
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
        <TimePickerContent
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
