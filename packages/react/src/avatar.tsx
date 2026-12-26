'use client';

import { type ComponentPropsWithRef, type ReactNode, useState } from 'react';

export type AvatarProps = Omit<
  ComponentPropsWithRef<'span'>,
  'children' | 'role' | 'aria-label'
> & {
  src?: string | undefined;
  alt: string;
  fallback?: ReactNode;
  imageClassName?: string | undefined;
};

function Picture({
  src,
  fallback,
  imageClassName,
}: Pick<AvatarProps, 'src' | 'fallback' | 'imageClassName'>) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return fallback;
  return <img src={src} alt="" className={imageClassName} onError={() => setFailed(true)} />;
}

export function Avatar({ src, alt, fallback, imageClassName, ...root }: AvatarProps) {
  return (
    <span {...root} role="img" aria-label={alt || undefined} aria-hidden={!alt || undefined}>
      <Picture
        key={src}
        src={src}
        imageClassName={imageClassName}
        fallback={fallback ?? Array.from(alt.trim())[0]}
      />
    </span>
  );
}
