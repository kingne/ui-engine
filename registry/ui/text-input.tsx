'use client';

import './animations.css';

import { TextInput as HeadlessTextInput, type TextInputProps } from '@kingne/ui-engine-react';

export const textInputClassName = `h-10 min-w-0 rounded-lg border border-border bg-background px-3 text-sm
        placeholder:text-muted-foreground focus:border-primary focus:outline-2 focus:outline-offset-2 focus:outline-primary
        user-invalid:border-red-500 disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-muted`;

export function TextInput({ className = '', clearClassName = '', ...props }: TextInputProps) {
  return (
    <HeadlessTextInput
      data-ui-motion="colors"
      {...props}
      className={`${textInputClassName} ${className}`}
      clearClassName={`shrink-0 rounded-md px-2 py-2 text-sm text-muted-foreground enabled:cursor-pointer
        enabled:hover:bg-muted enabled:hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary
        disabled:opacity-45 ${clearClassName}`}
    />
  );
}
