'use client';

import './animations.css';

import { OtpInput as HeadlessOtpInput, type OtpInputProps } from '@kingne/ui-engine-react';

export function OtpInput({ className = '', length = 6, style, ...props }: OtpInputProps) {
  return (
    <HeadlessOtpInput
      data-ui-motion="colors"
      {...props}
      length={length}
      className={`h-14 max-w-full min-w-0 rounded-lg border border-border bg-background pl-[0.75ch]
        font-mono text-2xl font-medium tracking-[1.5ch] caret-primary focus:border-primary
        focus:outline-2 focus:outline-offset-2 focus:outline-primary user-invalid:border-red-500
        disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-muted ${className}`}
      style={{
        // One monospaced digit plus its tracking takes 2.5ch. Keep the native text and caret.
        width: `calc(${length * 2.5 + 0.75}ch + 3px)`,
        backgroundImage:
          'repeating-linear-gradient(to right, transparent 0 0.75ch, var(--border) 0.75ch 1.75ch, transparent 1.75ch 2.5ch)',
        backgroundSize: 'calc(100% - 0.75ch) 2px',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'left bottom 0.5rem',
        ...style,
      }}
    />
  );
}
