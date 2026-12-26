import type { ComponentPropsWithRef } from 'react';

export function Card({ className = '', ...props }: ComponentPropsWithRef<'div'>) {
  return (
    <div
      {...props}
      className={`min-w-0 rounded-2xl border border-border bg-background text-foreground shadow-xs ${className}`}
    />
  );
}
export function CardHeader({ className = '', ...props }: ComponentPropsWithRef<'div'>) {
  return <div {...props} className={`px-5 pt-5 font-semibold ${className}`} />;
}
export function CardContent({ className = '', ...props }: ComponentPropsWithRef<'div'>) {
  return <div {...props} className={`p-5 text-sm ${className}`} />;
}
export function CardFooter({ className = '', ...props }: ComponentPropsWithRef<'div'>) {
  return <div {...props} className={`flex flex-wrap items-center gap-2 px-5 pb-5 ${className}`} />;
}
