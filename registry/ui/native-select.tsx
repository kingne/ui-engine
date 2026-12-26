import './animations.css';
import type { ComponentPropsWithRef } from 'react';

export type NativeSelectProps = ComponentPropsWithRef<'select'> & {
  'data-ui-motion'?: string;
};

export function NativeSelect({ className = '', ...props }: NativeSelectProps) {
  return (
    <select
      data-ui-motion="colors"
      {...props}
      className={`min-h-10 min-w-0 max-w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground
        enabled:cursor-pointer enabled:hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2
        focus-visible:outline-primary user-invalid:border-red-500 aria-invalid:border-red-500
        disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    />
  );
}
