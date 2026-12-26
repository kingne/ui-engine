import type { ComponentPropsWithRef, ReactNode } from 'react';

export type EmptyStateProps = Omit<ComponentPropsWithRef<'div'>, 'title'> & {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
};

export function EmptyState({
  title,
  description,
  icon,
  children,
  className = '',
  ...props
}: EmptyStateProps) {
  return (
    <div
      {...props}
      className={`flex min-w-0 flex-col items-center gap-2 rounded-2xl border border-dashed border-border px-5 py-10 text-center ${className}`}
    >
      {icon != null && (
        <div
          aria-hidden="true"
          className="mb-2 grid size-11 place-items-center rounded-xl bg-muted text-muted-foreground"
        >
          {icon}
        </div>
      )}
      <div className="font-semibold text-foreground">{title}</div>
      {description != null && (
        <div className="max-w-sm text-sm leading-6 text-muted-foreground">{description}</div>
      )}
      {children != null && (
        <div className="mt-3 flex flex-wrap justify-center gap-2">{children}</div>
      )}
    </div>
  );
}
