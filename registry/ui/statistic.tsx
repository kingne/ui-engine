import type { ComponentPropsWithRef, ReactNode } from 'react';

export type StatisticProps = Omit<ComponentPropsWithRef<'div'>, 'prefix'> & {
  label: ReactNode;
  value: number | string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  precision?: number;
  locale?: string;
};

export function Statistic({
  label,
  value,
  prefix,
  suffix,
  children,
  precision,
  locale = 'zh-CN',
  className = '',
  ...props
}: StatisticProps) {
  const text =
    typeof value === 'number'
      ? new Intl.NumberFormat(
          locale,
          precision === undefined
            ? undefined
            : { minimumFractionDigits: precision, maximumFractionDigits: precision },
        ).format(value)
      : value;
  return (
    <div {...props} className={`min-w-0 text-foreground ${className}`}>
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="mt-1 flex flex-wrap items-baseline gap-1 text-base font-medium">
        {prefix}
        <data
          value={value}
          className="wrap-anywhere text-3xl font-semibold tracking-tight tabular-nums"
        >
          {text}
        </data>
        {suffix}
      </div>
      {children}
    </div>
  );
}
