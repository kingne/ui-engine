import type { ComponentPropsWithRef, CSSProperties } from 'react';

export type GridProps = ComponentPropsWithRef<'div'> & {
  /** A positive column count, or a CSS grid-template-columns expression. */
  columns?: number | string;
  gap?: CSSProperties['gap'];
};

export function Grid({ columns = 2, gap, className = '', style, ...props }: GridProps) {
  if (typeof columns === 'number' && (!Number.isSafeInteger(columns) || columns < 1)) {
    throw new RangeError('Grid requires a positive integer column count');
  }
  const tracks = typeof columns === 'number' ? `repeat(${columns}, minmax(0, 1fr))` : columns;
  return (
    <div
      {...props}
      className={`grid min-w-0 ${className}`}
      style={{ gridTemplateColumns: tracks, gap, ...style }}
    />
  );
}
