import type { ComponentPropsWithRef } from 'react';

export type KbdProps = ComponentPropsWithRef<'kbd'>;

export function Kbd({ className = '', ...props }: KbdProps) {
  return (
    <kbd
      {...props}
      className={`inline-flex min-h-6 min-w-6 items-center justify-center rounded-md border border-border
        bg-muted px-1.5 align-middle font-sans text-xs font-medium text-foreground shadow-xs ${className}`}
    />
  );
}

export function KbdGroup({ className = '', ...props }: KbdProps) {
  return (
    <kbd
      {...props}
      className={`inline-flex items-center gap-1 align-middle font-sans ${className}`}
    />
  );
}
