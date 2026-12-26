'use client';

import { type AvatarProps, Avatar as HeadlessAvatar } from '@kingne/ui-engine-react';

export function Avatar({ className = '', imageClassName = '', ...props }: AvatarProps) {
  return (
    <HeadlessAvatar
      {...props}
      className={`inline-grid size-10 shrink-0 place-items-center overflow-hidden
    rounded-full bg-primary/10 text-sm font-semibold text-primary ${className}`}
      imageClassName={`size-full object-cover ${imageClassName}`}
    />
  );
}
