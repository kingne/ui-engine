'use client';

import type { ComponentPropsWithRef } from 'react';
import { type UseToggleOptions, useToggle } from './use-toggle';

export type ToggleProps = UseToggleOptions &
  Omit<ComponentPropsWithRef<'button'>, 'aria-pressed' | 'disabled'>;

export function Toggle(props: ToggleProps) {
  const { attributes, toggle } = useToggle(props);
  const { pressed, defaultPressed, onPressedChange, disabled, type, onClick, ...button } = props;

  return (
    <button
      {...button}
      {...attributes}
      type={type ?? attributes.type}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggle();
      }}
    />
  );
}
