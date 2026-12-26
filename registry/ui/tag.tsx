'use client';

import { Tag as HeadlessTag, type TagProps as HeadlessTagProps } from '@kingne/ui-engine-react';
import { tones } from './badge';

export type TagProps = HeadlessTagProps & { tone?: keyof typeof tones };

export function Tag({ tone = 'neutral', className = '', closeClassName = '', ...props }: TagProps) {
  return (
    <HeadlessTag
      {...props}
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${tones[tone]} ${className}`}
      closeClassName={`inline-flex size-5 cursor-pointer items-center justify-center rounded text-base hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-primary ${closeClassName}`}
    />
  );
}
