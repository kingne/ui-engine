import './animations.css';
import type { ComponentPropsWithRef } from 'react';

export type InputGroupProps = ComponentPropsWithRef<'fieldset'> & {
  'data-ui-motion'?: string;
};

export function InputGroup({ className = '', ...props }: InputGroupProps) {
  return (
    <fieldset
      data-ui-motion="colors"
      {...props}
      className={`m-0 flex min-w-0 items-center gap-2 rounded-lg border border-border bg-background px-3 py-0 text-sm text-foreground
        focus-within:border-primary focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary
        has-[>input:user-invalid]:border-red-500 has-[>input[aria-invalid=true]]:border-red-500
        [&>input]:h-10 [&>input]:min-w-0 [&>input]:flex-1 [&>input]:border-0 [&>input]:bg-transparent
        [&>input]:px-0 [&>input:focus]:outline-none [&>input]:placeholder:text-muted-foreground ${className}`}
    />
  );
}

export function InputGroupAddon({ className = '', ...props }: ComponentPropsWithRef<'span'>) {
  return (
    <span
      {...props}
      className={`inline-flex shrink-0 items-center gap-1 text-muted-foreground ${className}`}
    />
  );
}
