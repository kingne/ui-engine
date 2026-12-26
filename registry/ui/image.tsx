'use client';

import './animations.css';

import { Image as HeadlessImage, type ImageProps } from '@kingne/ui-engine-react';
import { dialogButton } from './dialog';

export function Image({
  className = '',
  triggerClassName = '',
  dialogClassName = '',
  previewClassName = '',
  closeClassName = '',
  ...props
}: ImageProps) {
  return (
    <HeadlessImage
      data-ui-motion="panel-enter"
      {...props}
      className={`block max-w-full rounded-xl object-cover ${className}`}
      triggerClassName={`max-w-full cursor-zoom-in rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${triggerClassName}`}
      dialogClassName={`m-auto max-h-[calc(100dvh-2rem)] max-w-[calc(100vw-2rem)] overflow-auto rounded-xl bg-background p-3 backdrop:bg-black/70 ${dialogClassName}`}
      previewClassName={`block max-h-[calc(100dvh-7rem)] max-w-full rounded-lg object-contain ${previewClassName}`}
      closeClassName={`${dialogButton} ms-auto mb-2 flex ${closeClassName}`}
    />
  );
}
