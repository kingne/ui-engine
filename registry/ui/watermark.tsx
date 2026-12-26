import { type ComponentPropsWithRef, useId } from 'react';

export type WatermarkProps = ComponentPropsWithRef<'div'> & {
  text: string;
  rotate?: number;
  tileWidth?: number;
  tileHeight?: number;
  markClassName?: string;
};

export function Watermark({
  text,
  rotate = -25,
  tileWidth = 160,
  tileHeight = 96,
  children,
  className = '',
  markClassName = '',
  ...props
}: WatermarkProps) {
  const id = useId();
  if (
    !(
      tileWidth > 0 &&
      tileHeight > 0 &&
      Number.isFinite(tileWidth + tileHeight) &&
      Number.isFinite(rotate)
    )
  ) {
    throw new RangeError('Watermark requires positive tile dimensions and a finite rotation');
  }

  return (
    <div {...props} className={`relative isolate ${className}`}>
      {children}
      <svg
        aria-hidden="true"
        focusable="false"
        className={`pointer-events-none absolute inset-0 size-full select-none text-foreground/15 ${markClassName}`}
      >
        <defs>
          <pattern
            id={id}
            width={tileWidth}
            height={tileHeight}
            patternUnits="userSpaceOnUse"
            patternTransform={`rotate(${rotate})`}
          >
            <text
              x={tileWidth / 2}
              y={tileHeight / 2}
              fill="currentColor"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="14"
            >
              {text}
            </text>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
    </div>
  );
}
