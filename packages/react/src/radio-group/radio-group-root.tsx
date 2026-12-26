'use client';

import { type ComponentPropsWithRef, type ReactNode, useImperativeHandle, useRef } from 'react';
import { useFieldsetReset } from '../use-fieldset-reset';
import type { UseRadioGroupReturn } from './use-radio-group';

export type RadioGroupRootProps = Omit<
  ComponentPropsWithRef<'fieldset'>,
  'disabled' | 'form' | 'name' | 'defaultValue'
> & {
  group: UseRadioGroupReturn;
  legend: ReactNode;
};

export function RadioGroupRoot({ group, legend, ref, children, ...props }: RadioGroupRootProps) {
  const element = useRef<HTMLFieldSetElement>(null);
  useImperativeHandle<HTMLFieldSetElement | null, HTMLFieldSetElement | null>(
    ref,
    () => element.current,
    [],
  );

  useFieldsetReset(element, group.reset);

  return (
    <fieldset {...props} ref={element} form={group.form} disabled={group.disabled}>
      <legend>{legend}</legend>
      {children}
    </fieldset>
  );
}
