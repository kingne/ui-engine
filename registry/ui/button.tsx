'use client';

import './animations.css';

import {
  Button as HeadlessButton,
  type ButtonProps as HeadlessButtonProps,
} from '@kingne/ui-engine-react';

const variants = {
  solid: 'bg-primary text-primary-foreground enabled:hover:bg-primary/90',
  outline: 'border border-border bg-background text-foreground shadow-xs enabled:hover:bg-muted',
  ghost: 'text-foreground enabled:hover:bg-muted',
  danger: 'bg-red-600 text-white enabled:hover:bg-red-700',
};
const sizes = {
  sm: 'min-h-8 px-3 text-xs',
  md: 'min-h-10 px-4 text-sm',
  lg: 'min-h-12 px-5 text-base',
};
export type ButtonProps = HeadlessButtonProps & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  'data-ui-motion'?: string;
};
export function Button({
  variant = 'solid',
  size = 'md',
  className = '',
  loading,
  children,
  'data-ui-motion': motion = 'colors',
  ...props
}: ButtonProps) {
  return (
    <HeadlessButton
      data-ui-motion={motion}
      {...props}
      loading={loading ?? false}
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-medium
      enabled:cursor-pointer enabled:active:brightness-95 disabled:cursor-not-allowed disabled:opacity-50
      focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
      ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {loading && (
        <span
          aria-hidden="true"
          data-ui-motion={motion === 'colors' ? 'spin' : motion}
          className="size-3.5 rounded-full border-2 border-current border-r-transparent"
        />
      )}
      {children}
    </HeadlessButton>
  );
}
