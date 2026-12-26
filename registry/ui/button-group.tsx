import type { ComponentPropsWithRef } from 'react';

export type ButtonGroupProps = ComponentPropsWithRef<'fieldset'> & {
  orientation?: 'horizontal' | 'vertical';
};

export function ButtonGroup({
  orientation = 'horizontal',
  className = '',
  ...props
}: ButtonGroupProps) {
  const edges =
    orientation === 'horizontal'
      ? '[&>:not(:first-child)]:-ms-px [&>:not(:first-child)]:rounded-s-none [&>:not(:last-child)]:rounded-e-none'
      : 'flex-col [&>:not(:first-child)]:-mt-px [&>:not(:first-child)]:rounded-t-none [&>:not(:last-child)]:rounded-b-none';
  return (
    <fieldset
      {...props}
      data-orientation={orientation}
      className={`isolate m-0 inline-flex min-w-0 border-0 p-0 [&>:focus-visible]:z-10 [&>[aria-pressed=true]]:z-1 ${edges} ${className}`}
    />
  );
}
