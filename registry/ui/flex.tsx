import type { ComponentPropsWithRef, CSSProperties } from 'react';

export type FlexProps = ComponentPropsWithRef<'div'> & {
  direction?: CSSProperties['flexDirection'];
  align?: CSSProperties['alignItems'];
  justify?: CSSProperties['justifyContent'];
  wrap?: CSSProperties['flexWrap'];
  gap?: CSSProperties['gap'];
};

export function Flex({
  direction,
  align,
  justify,
  wrap,
  gap,
  className = '',
  style,
  ...props
}: FlexProps) {
  return (
    <div
      {...props}
      className={`flex min-w-0 ${className}`}
      style={{
        flexDirection: direction,
        alignItems: align,
        justifyContent: justify,
        flexWrap: wrap,
        gap,
        ...style,
      }}
    />
  );
}
