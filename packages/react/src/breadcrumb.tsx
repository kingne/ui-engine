import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface BreadcrumbItem {
  label: ReactNode;
  href: string;
}
export type BreadcrumbProps = Omit<ComponentPropsWithRef<'nav'>, 'children'> & {
  items: readonly BreadcrumbItem[];
  separator?: ReactNode;
};

export function Breadcrumb({ items, separator = '/', ...nav }: BreadcrumbProps) {
  return (
    <nav aria-label="面包屑" {...nav}>
      <ol>
        {items.map(({ href, label }, index) => (
          <li key={href}>
            {index > 0 && <span aria-hidden="true">{separator}</span>}
            {index === items.length - 1 ? (
              <span aria-current="page">{label}</span>
            ) : (
              <a href={href}>{label}</a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
