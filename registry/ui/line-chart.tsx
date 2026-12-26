import { type ComponentPropsWithRef, useId } from 'react';

export type LineChartProps = Omit<ComponentPropsWithRef<'figure'>, 'children'> & {
  label: string;
  data: readonly { label: string; value: number }[];
  fillArea?: boolean;
};

export function LineChart({
  label,
  data,
  fillArea = true,
  className = '',
  ...figure
}: LineChartProps) {
  const id = useId();
  if (!data.length)
    return (
      <figure {...figure} className={className} aria-label={label}>
        暂无数据
      </figure>
    );
  const values = data.map((d) => d.value);
  if (!values.every(Number.isFinite)) throw new RangeError('LineChart requires finite values');
  const low = values.reduce((a, b) => Math.min(a, b));
  const high = values.reduce((a, b) => Math.max(a, b));
  const points = values.map((value, i) => ({
    x: data.length === 1 ? 250 : (500 * i) / (data.length - 1),
    y: high === low ? 90 : 164 - (144 * (value - low)) / (high - low),
  }));
  const stride = Math.max(1, Math.ceil((data.length - 1) / 5));
  const line = points
    .map(({ x, y }, i) => {
      const prev = points[i - 1];
      if (!prev) return `M ${x} ${y}`;
      const pivot = (prev.x + x) / 2;
      return `C ${pivot} ${prev.y} ${pivot} ${y} ${x} ${y}`;
    })
    .join(' ');
  return (
    <figure {...figure} aria-label={label} className={`w-full min-w-0 text-primary ${className}`}>
      <svg aria-hidden="true" className="block w-full overflow-visible" viewBox="0 0 500 180">
        <defs>
          <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".26" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".02" />
          </linearGradient>
        </defs>
        {[18, 70, 122, 174].map((y) => (
          <path key={y} d={`M0 ${y}H500`} stroke="var(--border)" strokeDasharray="5 5" />
        ))}
        {fillArea && points.length > 1 && <path d={`${line} L500 180 H0 Z`} fill={`url(#${id})`} />}
        <path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        {points.map(({ x, y }, i) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r="6"
            stroke="var(--background)"
            strokeWidth="2.5"
            className="fill-current opacity-0 last:opacity-100 hover:opacity-100"
          >
            <title>{`${data[i]?.label} · ${data[i]?.value}`}</title>
          </circle>
        ))}
      </svg>
      <ol className="mt-2 flex justify-between text-xs text-muted-foreground">
        {data.map(({ label, value }, i) => (
          <li
            key={points[i]?.x}
            className={
              i === data.length - 1 || (i % stride === 0 && i <= data.length - 1 - stride / 2)
                ? ''
                : 'sr-only'
            }
          >
            {label}
            <span className="sr-only"> {value}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
