import type { ComponentPropsWithRef } from 'react';

export type LabelProps = ComponentPropsWithRef<'label'> & {
  /** Visual hint only. Set required on the associated control for browser validation. */
  required?: boolean;
};

export function Label({ htmlFor, required, children, className = '', ...props }: LabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      {...props}
      className={`inline-flex items-center gap-1.5 text-sm font-medium text-foreground has-disabled:opacity-60 ${className}`}
    >
      {children}
      {required && (
        <span aria-hidden="true" className="text-red-600 [.dark_&]:text-red-400">
          *
        </span>
      )}
    </label>
  );
}
