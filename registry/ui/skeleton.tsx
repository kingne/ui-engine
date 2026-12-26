import './animations.css';
import type { ComponentPropsWithRef } from 'react';

export function Skeleton({
  className = '',
  ...props
}: Omit<ComponentPropsWithRef<'div'>, 'children' | 'aria-hidden'>) {
  return (
    <div
      data-ui-motion="pulse"
      {...props}
      aria-hidden="true"
      className={`min-h-3 rounded-md bg-border ${className}`}
    />
  );
}
