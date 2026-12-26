'use client';

import { type FormFieldProps, FormField as HeadlessFormField } from '@kingne/ui-engine-react';

export function FormField({ className = '', ...props }: FormFieldProps) {
  return (
    <HeadlessFormField
      {...props}
      className={`grid min-w-0 gap-2 text-sm
    [&>label]:font-medium [&>label>span[aria-hidden]]:text-red-600
    [&>[data-description]]:text-xs [&>[data-description]]:text-muted-foreground
    [&>[role=alert]]:text-xs [&>[role=alert]]:text-red-600 [.dark_&>[role=alert]]:text-red-400
    [&>[aria-invalid=true]]:border-red-500 ${className}`}
    />
  );
}
