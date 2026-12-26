'use client';

import {
  type ComponentPropsWithRef,
  type ReactNode,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from 'react';
import { Toggle, type ToggleProps } from '../toggle';
import {
  type ToggleGroupOption,
  type UseToggleGroupOptions,
  type UseToggleGroupReturn,
  useToggleGroup,
} from './use-toggle-group';

export type ToggleGroupItemProps = Omit<
  ToggleProps,
  'type' | 'value' | 'pressed' | 'defaultPressed' | 'onPressedChange' | 'disabled' | 'tabIndex'
> & {
  group: UseToggleGroupReturn;
  value: string;
};

export function ToggleGroupItem({
  group,
  value,
  ref,
  onKeyDown,
  onFocus,
  onBlur,
  ...props
}: ToggleGroupItemProps) {
  const element = useRef<HTMLButtonElement>(null);
  const { registerItem } = group;
  useImperativeHandle<HTMLButtonElement | null, HTMLButtonElement | null>(
    ref,
    () => element.current,
    [],
  );
  useLayoutEffect(() => {
    if (element.current) return registerItem(value, element.current);
  }, [registerItem, value]);

  return (
    <Toggle
      {...props}
      ref={element}
      tabIndex={group.tabStop === value ? 0 : -1}
      pressed={group.isPressed(value)}
      disabled={group.isDisabled(value)}
      onPressedChange={() => group.toggle(value)}
      onFocus={(event) => {
        group.setFocused(value);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        group.setFocused(undefined);
        onBlur?.(event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
        const node = event.currentTarget;
        const rtl =
          (node.closest('[dir]')?.getAttribute('dir') ??
            node.ownerDocument.defaultView?.getComputedStyle(node).direction) === 'rtl';
        if (group.move(value, event.key, rtl)) event.preventDefault();
      }}
    />
  );
}

export type ToggleGroupProps = UseToggleGroupOptions<ToggleGroupOption & { label: ReactNode }> &
  Omit<
    ComponentPropsWithRef<'fieldset'>,
    keyof UseToggleGroupOptions | 'role' | 'aria-label' | 'children'
  > & {
    label: string;
    itemClassName?: string;
  };

export function ToggleGroup(props: ToggleGroupProps) {
  const group = useToggleGroup(props);
  const {
    items,
    label,
    itemClassName,
    type,
    disabled,
    orientation,
    value,
    defaultValue,
    onValueChange,
    ...root
  } = props;
  return (
    <fieldset
      {...root}
      disabled={group.disabled}
      aria-label={label}
      data-orientation={group.orientation}
    >
      {items.map((item) => (
        <ToggleGroupItem
          key={item.value}
          value={item.value}
          group={group}
          className={itemClassName}
        >
          {item.label}
        </ToggleGroupItem>
      ))}
    </fieldset>
  );
}
