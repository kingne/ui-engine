import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface Step {
  value: string;
  label: ReactNode;
  description?: ReactNode;
}
export type StepsProps = Omit<ComponentPropsWithRef<'ol'>, 'children' | 'start' | 'reversed'> & {
  items: readonly Step[];
  current: string;
  orientation?: 'horizontal' | 'vertical';
  itemClassName?: string;
};

export function Steps({
  items,
  current,
  orientation = 'horizontal',
  itemClassName,
  ...props
}: StepsProps) {
  const index = items.findIndex((item) => item.value === current);
  if (index < 0) throw new RangeError('Steps current must match a step');
  if (new Set(items.map((item) => item.value)).size !== items.length)
    throw new Error('Duplicate step value');
  return (
    <ol {...props} data-orientation={orientation}>
      {items.map(({ value, label, description }, i) => (
        <li
          key={value}
          className={itemClassName}
          data-number={i + 1}
          aria-current={i === index ? 'step' : undefined}
          data-state={i < index ? 'complete' : i === index ? 'current' : 'upcoming'}
        >
          <div>
            {label}
            {description != null && <div data-description="">{description}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
