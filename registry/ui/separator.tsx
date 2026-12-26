import type { ComponentPropsWithRef } from 'react';

export type SeparatorProps = Omit<ComponentPropsWithRef<'hr'>, 'children' | 'aria-orientation'> & {
  orientation?: 'horizontal' | 'vertical';
};

export function Separator({
  orientation = 'horizontal',
  className = '',
  ...props
}: SeparatorProps) {
  return (
    <hr
      {...props}
      aria-orientation={orientation}
      className={`shrink-0 border-0 bg-border
    ${orientation === 'horizontal' ? 'h-px w-full' : 'w-px self-stretch'} ${className}`}
    />
  );
}
