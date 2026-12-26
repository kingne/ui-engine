'use client';

import { type ComponentPropsWithRef, type ReactNode, useId } from 'react';

export interface FormControlProps {
  id: string;
  required: boolean;
  'aria-describedby'?: string | undefined;
  'aria-invalid'?: true | undefined;
}

export type FormFieldProps = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
  label: ReactNode;
  controlId?: string;
  description?: string;
  error?: string;
  required?: boolean;
  children: (control: FormControlProps) => ReactNode;
};

export function FormField({
  label,
  controlId,
  description,
  error,
  required = false,
  children,
  ...root
}: FormFieldProps) {
  const id = useId();
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const control: FormControlProps = {
    id: controlId ?? id,
    required,
    'aria-describedby': [descriptionId, errorId].filter(Boolean).join(' ') || undefined,
    'aria-invalid': error ? true : undefined,
  };
  return (
    <div {...root}>
      <label htmlFor={control.id}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children(control)}
      {description && (
        <div id={descriptionId} data-description="">
          {description}
        </div>
      )}
      {error && (
        <div id={errorId} role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
