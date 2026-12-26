'use client';

import type { ComponentPropsWithRef } from 'react';

export type ButtonProps = ComponentPropsWithRef<'button'> & { loading?: boolean };

export function Button({ type = 'button', loading = false, disabled, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || props['aria-busy']}
      data-loading={loading ? '' : undefined}
    />
  );
}
