import type { ComponentPropsWithRef, Key, ReactNode } from 'react';

export interface DescriptionItem {
  key: Key;
  label: ReactNode;
  value: ReactNode;
}

export type DescriptionsProps = Omit<ComponentPropsWithRef<'dl'>, 'children'> & {
  items: readonly DescriptionItem[];
  columns?: 1 | 2 | 3;
};

const layouts = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
};

export function Descriptions({ items, columns = 1, className = '', ...props }: DescriptionsProps) {
  return (
    <dl
      {...props}
      className={`grid gap-x-6 gap-y-3 text-sm text-foreground ${layouts[columns]} ${className}`}
    >
      {items.map(({ key, label, value }) => (
        <div key={key} className="flex min-w-0 flex-wrap justify-between gap-x-4 gap-y-1">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="min-w-0 wrap-anywhere font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
