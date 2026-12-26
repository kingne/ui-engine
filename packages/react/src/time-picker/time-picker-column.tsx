'use client';

import {
  type ComponentPropsWithRef,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from 'react';
import type { TimeUnit } from './time-slots';
import type { UseTimePickerReturn } from './use-time-picker';

const labels = { hour: '小时', minute: '分钟', second: '秒' };

export type TimePickerColumnProps = Omit<
  ComponentPropsWithRef<'div'>,
  'role' | 'tabIndex' | 'aria-activedescendant' | 'children'
> & {
  picker: Pick<
    UseTimePickerReturn,
    | 'columns'
    | 'disabled'
    | 'readOnly'
    | 'units'
    | 'open'
    | 'getOptions'
    | 'focusColumn'
    | 'select'
    | 'move'
    | 'confirm'
  >;
  unit: TimeUnit;
  onEnter?: (() => void) | undefined;
  optionClassName?: string | undefined;
};

export function TimePickerColumn({
  picker,
  unit,
  ref,
  onKeyDown,
  onEnter = picker.confirm,
  optionClassName,
  ...list
}: TimePickerColumnProps) {
  const id = useId();
  const element = useRef<HTMLDivElement>(null);
  const selected = useRef<HTMLButtonElement>(null);
  const { columns, disabled, readOnly, units, open } = picker;
  const options = open ? picker.getOptions(unit) : [];
  const active = options.find((option) => option.selected);
  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(ref, () => element.current, []);

  // Scroll just this column. Scrolling the page would also move the popup anchor.
  useLayoutEffect(() => {
    const node = element.current;
    if (!node) return;
    function reveal() {
      const row = selected.current;
      if (!node || !row) return;
      const top = row.getBoundingClientRect().top - node.getBoundingClientRect().top;
      if (top < 0 || top + row.offsetHeight > node.clientHeight) {
        node.scrollTop += top - (node.clientHeight - row.offsetHeight) / 2;
      }
    }
    columns.current.set(unit, { element: node, reveal });
    return () => {
      columns.current.delete(unit);
      // Precision can change while the user is editing seconds.
      const root = node.getRootNode() as Document | ShadowRoot;
      if (unit === 'second' && root.activeElement === node) {
        columns.current.get('minute')?.element.focus({ preventScroll: true });
      }
    };
  }, [columns, unit]);

  const selectedValue = active?.value;
  useLayoutEffect(() => {
    if (selectedValue !== undefined) columns.current.get(unit)?.reveal();
  }, [selectedValue, unit, columns]);

  return (
    <div
      aria-label={labels[unit]}
      {...list}
      ref={element}
      role="listbox"
      data-unit={unit}
      aria-disabled={disabled}
      aria-readonly={readOnly}
      aria-activedescendant={active ? `${id}-${active.value}` : undefined}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (
          event.defaultPrevented ||
          disabled ||
          event.altKey ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey
        ) {
          return;
        }
        const { key } = event;
        if (key === 'ArrowLeft' || key === 'ArrowRight') {
          event.preventDefault();
          const rtl = event.currentTarget.closest('[dir]')?.getAttribute('dir') === 'rtl';
          const forward = (key === 'ArrowRight') !== rtl;
          const next = units[units.indexOf(unit) + (forward ? 1 : -1)];
          if (next) picker.focusColumn(next);
        } else if (key === 'Enter') {
          event.preventDefault();
          if (!event.repeat) onEnter();
        } else if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'Home' || key === 'End') {
          event.preventDefault();
          picker.move(unit, key);
        }
      }}
    >
      {options.map((option) => (
        <button
          key={option.value}
          ref={option.selected ? selected : null}
          type="button"
          role="option"
          id={`${id}-${option.value}`}
          tabIndex={-1}
          aria-selected={option.selected}
          aria-disabled={option.disabled || disabled || readOnly}
          disabled={option.disabled || disabled || readOnly}
          className={optionClassName}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            picker.focusColumn(unit);
            picker.select(unit, option.value);
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
