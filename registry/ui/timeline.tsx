import type { ComponentPropsWithRef, Key, ReactNode } from 'react';

export interface TimelineItem {
  key: Key;
  title: ReactNode;
  description?: ReactNode;
  time?: ReactNode;
  tone?: 'neutral' | 'accent' | 'success' | 'danger';
}

export type TimelineProps = Omit<ComponentPropsWithRef<'ol'>, 'children'> & {
  items: readonly TimelineItem[];
};

const dots = {
  neutral: 'bg-muted-foreground',
  accent: 'bg-primary',
  success: 'bg-emerald-500',
  danger: 'bg-red-500',
};

export function Timeline({ items, className = '', ...props }: TimelineProps) {
  return (
    <ol {...props} className={`text-sm text-foreground ${className}`}>
      {items.map(({ key, title, description, time, tone = 'accent' }) => (
        <li
          key={key}
          className="relative ps-5 pb-4 last:pb-0 not-last:before:absolute not-last:before:start-1 not-last:before:top-2.5 not-last:before:bottom-0 not-last:before:border-s not-last:before:border-border"
        >
          <span
            aria-hidden="true"
            className={`absolute start-0 top-1.5 size-2 rounded-full ${dots[tone]}`}
          />
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="font-medium">{title}</span>
            {time != null && (
              <span className="text-xs text-muted-foreground tabular-nums">{time}</span>
            )}
          </div>
          {description != null && <div className="mt-1 text-muted-foreground">{description}</div>}
        </li>
      ))}
    </ol>
  );
}
