'use client';

import { type ComponentPropsWithRef, type ReactNode, useImperativeHandle, useRef } from 'react';
import { useFieldsetReset } from '../use-fieldset-reset';
import type { UseCheckboxGroupReturn } from './use-checkbox-group';

export type CheckboxGroupRootProps = Omit<
  ComponentPropsWithRef<'fieldset'>,
  'disabled' | 'form' | 'name' | 'defaultValue'
> & {
  group: UseCheckboxGroupReturn;
  legend: ReactNode;
};

export function CheckboxGroupRoot({
  group,
  legend,
  ref,
  children,
  ...props
}: CheckboxGroupRootProps) {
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
