import type { ComponentPropsWithRef } from 'react';

const variants = {
  plain: '',
  outline: 'rounded-xl border border-border p-3',
  muted: 'rounded-xl bg-muted p-3',
};

export type ItemProps = ComponentPropsWithRef<'div'> & {
  variant?: keyof typeof variants;
};

export function Item({ variant = 'plain', className = '', ...props }: ItemProps) {
  return (
    <div
      {...props}
      className={`flex min-w-0 items-center gap-3 text-sm text-foreground ${variants[variant]} ${className}`}
    />
  );
}

export function ItemMedia({ className = '', ...props }: ComponentPropsWithRef<'div'>) {
  return <div {...props} className={`flex shrink-0 items-center ${className}`} />;
}

export function ItemContent({ className = '', ...props }: ComponentPropsWithRef<'div'>) {
  return (
    <div
      {...props}
      className={`min-w-0 flex-1 space-y-0.5 [overflow-wrap:anywhere] ${className}`}
    />
  );
}

export function ItemTitle({ className = '', ...props }: ComponentPropsWithRef<'div'>) {
  return <div {...props} className={`font-medium ${className}`} />;
}

export function ItemDescription({ className = '', ...props }: ComponentPropsWithRef<'p'>) {
  return <p {...props} className={`text-xs leading-5 text-muted-foreground ${className}`} />;
}

export function ItemActions({ className = '', ...props }: ComponentPropsWithRef<'div'>) {
  return <div {...props} className={`flex shrink-0 items-center gap-2 ${className}`} />;
}
