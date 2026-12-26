import type { ComponentPropsWithRef, ReactNode } from 'react';
import { tones } from './badge';

const icons = {
  success: ['完成', 'M5 12l4 4L19 6'],
  warning: ['注意', 'M12 6v7m0 4v.1'],
  error: ['错误', 'M6 6l12 12M18 6 6 18'],
  info: ['提示', 'M12 7v.1M12 11v6'],
} as const;

export type ResultProps = Omit<ComponentPropsWithRef<'section'>, 'title'> & {
  title: ReactNode;
  description?: ReactNode;
  status?: keyof typeof icons;
  icon?: ReactNode;
};

export function Result({
  title,
  description,
  status = 'info',
  icon,
  children,
  className = '',
  ...props
}: ResultProps) {
  const [label, path] = icons[status];
  const color = status === 'error' ? 'danger' : status === 'info' ? 'accent' : status;
  return (
    <section
      {...props}
      data-status={status}
      className={`flex flex-col items-center gap-2 text-center text-sm text-foreground ${className}`}
    >
      {icon ?? (
        <span className={`inline-grid size-10 place-items-center rounded-full ${tones[color]}`}>
          <svg
            role="img"
            aria-label={label}
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <title>{label}</title>
            <path d={path} />
          </svg>
        </span>
      )}
      <h2 className="text-lg font-semibold">{title}</h2>
      {description != null && (
        <div className="max-w-md leading-6 text-muted-foreground">{description}</div>
      )}
      {children}
    </section>
  );
}
