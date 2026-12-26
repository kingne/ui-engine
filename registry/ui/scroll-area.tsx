import type { ComponentPropsWithRef } from 'react';

export type ScrollAreaProps = ComponentPropsWithRef<'section'> & {
  orientation?: 'vertical' | 'horizontal' | 'both';
} & ({ 'aria-label': string } | { 'aria-labelledby': string });

const overflow = {
  vertical: 'overflow-y-auto overflow-x-hidden',
  horizontal: 'overflow-x-auto overflow-y-hidden',
  both: 'overflow-auto',
};

export function ScrollArea({
  orientation = 'vertical',
  className = '',
  ...props
}: ScrollAreaProps) {
  return (
    <section
      // biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users need to focus this region to scroll it with arrow keys.
      tabIndex={0}
      {...props}
      data-orientation={orientation}
      className={`min-h-0 min-w-0 [scrollbar-width:thin]
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
        ${overflow[orientation]} ${className}`}
    />
  );
}
