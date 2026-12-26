'use client';

import './animations.css';

import { type FileInputProps, FileInput as HeadlessFileInput } from '@kingne/ui-engine-react';

export function FileInput({ className = '', clearClassName = '', ...props }: FileInputProps) {
  return (
    <HeadlessFileInput
      data-ui-motion="colors"
      {...props}
      className={`min-h-10 min-w-0 max-w-full rounded-lg border border-border bg-background text-sm text-muted-foreground
    file:me-3 file:min-h-10 file:border-0 file:border-e file:border-border file:bg-muted file:px-3 file:font-medium file:text-foreground
    enabled:file:cursor-pointer enabled:hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 ${className}`}
      clearClassName={`shrink-0 rounded-md px-2 py-2 text-sm text-muted-foreground enabled:cursor-pointer enabled:hover:bg-muted disabled:opacity-50 ${clearClassName}`}
    />
  );
}
