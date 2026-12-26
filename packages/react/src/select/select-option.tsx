'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { UseSelectReturn } from './use-select';

export type SelectOptionProps = Omit<
  ComponentPropsWithRef<'button'>,
  'type' | 'role' | 'id' | 'disabled' | 'tabIndex' | 'aria-selected' | 'aria-disabled' | 'value'
> & { select: UseSelectReturn; value: string };

export function SelectOption(props: SelectOptionProps) {
  return <ListboxOption {...props} />;
}

type ListboxOptionProps = Omit<SelectOptionProps, 'select'> & {
  select: Pick<UseSelectReturn, 'active' | 'choose' | 'getOptionAttributes'> & {
    trigger: HTMLElement | null;
  };
};

export function ListboxOption({
  select,
  value,
  ref,
  onClick,
  onMouseDown,
  ...button
}: ListboxOptionProps) {
  const element = useRef<HTMLButtonElement>(null);
  const active = select.active === value && !!select.trigger;
  useImperativeHandle<HTMLButtonElement | null, HTMLButtonElement | null>(
    ref,
    () => element.current,
    [],
  );
  useLayoutEffect(() => {
    if (active) element.current?.scrollIntoView?.({ block: 'nearest' });
  }, [active]);

  return (
    <button
      {...button}
      {...select.getOptionAttributes(value)}
      ref={element}
      onMouseDown={(event) => {
        onMouseDown?.(event);
        // The combobox keeps DOM focus while aria-activedescendant moves.
        event.preventDefault();
      }}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) select.choose(value);
      }}
    />
  );
}
