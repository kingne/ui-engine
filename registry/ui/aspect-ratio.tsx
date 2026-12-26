import type { ComponentPropsWithRef } from 'react';

export type AspectRatioProps = ComponentPropsWithRef<'div'> & {
  /** Width divided by height. */
  ratio?: number;
};

export function AspectRatio({ ratio = 1, className = '', style, ...props }: AspectRatioProps) {
  if (!Number.isFinite(ratio) || ratio <= 0) {
    throw new RangeError('AspectRatio requires a finite, positive ratio');
  }
  return (
    <div
      {...props}
      className={`relative w-full min-w-0 overflow-hidden
        [&>img]:size-full [&>img]:object-cover [&>video]:size-full [&>video]:object-cover ${className}`}
      style={{ aspectRatio: ratio, ...style }}
    />
  );
}
