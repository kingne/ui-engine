'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { UseSelectReturn } from './use-select';
import { useSelectReset } from './use-select-reset';

export type SelectButtonProps = Omit<
  ComponentPropsWithRef<'button'>,
  | keyof UseSelectReturn['triggerAttributes']
  | 'value'
  | 'defaultValue'
  | 'aria-label'
  | 'aria-labelledby'
> & { placeholder?: string } & ({ 'aria-label': string } | { 'aria-labelledby': string });

export type SelectTriggerProps = SelectButtonProps & { select: UseSelectReturn };

export function SelectTrigger({
  select,
  placeholder = '请选择',
  ref,
  name,
  form,
  onClick,
  onKeyDown,
  children,
  ...button
}: SelectTriggerProps) {
  const element = useRef<HTMLButtonElement>(null);
  const { registerTrigger, reset } = select;
  useImperativeHandle<HTMLButtonElement | null, HTMLButtonElement | null>(
    ref,
    () => element.current,
    [],
  );
  useLayoutEffect(() => {
    registerTrigger(element.current);
    return () => registerTrigger(null);
  }, [registerTrigger]);

  useSelectReset(element, reset);

  return (
    <>
      <button
        {...button}
        {...select.triggerAttributes}
        ref={element}
        form={form}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          event.currentTarget.focus({ preventScroll: true });
          select.toggle();
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
          const key = event.key;
          if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Home' || key === 'End') {
            event.preventDefault();
            select.move(key);
          } else if (select.open && (key === 'Enter' || key === ' ')) {
            event.preventDefault();
            if (select.active !== null) select.choose(select.active);
          } else if (select.open && key === 'Escape') {
            // The Portal target may not have mounted a dismiss listener yet.
            event.preventDefault();
            select.close();
          } else if (select.open && key === 'Tab') {
            select.close();
          }
        }}
      >
        {children ?? select.selected?.label ?? placeholder}
      </button>
      {name && select.value !== null && (
        <input
          type="hidden"
          name={name}
          form={form}
          value={select.value}
          disabled={select.triggerAttributes.disabled || select.selected?.disabled}
        />
      )}
    </>
  );
}
