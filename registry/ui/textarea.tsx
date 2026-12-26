'use client';

import './animations.css';

import { Textarea as HeadlessTextarea, type TextareaProps } from '@kingne/ui-engine-react';

export function Textarea({ className = '', clearClassName = '', ...props }: TextareaProps) {
  return (
    <HeadlessTextarea
      data-ui-motion="colors"
      {...props}
      className={`block w-full min-w-0 resize-y rounded-lg border border-border bg-background px-3 py-2 text-sm leading-6
        placeholder:text-muted-foreground focus:border-primary focus:outline-2 focus:outline-offset-2 focus:outline-primary
        user-invalid:border-red-500 disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-muted ${className}`}
      clearClassName={`shrink-0 rounded-md px-2 py-2 text-sm text-muted-foreground enabled:cursor-pointer
        enabled:hover:bg-muted enabled:hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary
        disabled:opacity-45 ${clearClassName}`}
    />
  );
}
