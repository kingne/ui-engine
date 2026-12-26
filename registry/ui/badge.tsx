import type { ComponentPropsWithRef } from 'react';

export const tones = {
  neutral: 'bg-muted text-foreground',
  accent: 'bg-primary/10 text-primary',
  success: 'bg-emerald-50 text-emerald-800 [.dark_&]:bg-emerald-950 [.dark_&]:text-emerald-200',
  warning: 'bg-amber-50 text-amber-800 [.dark_&]:bg-amber-950 [.dark_&]:text-amber-200',
  danger: 'bg-red-50 text-red-700 [.dark_&]:bg-red-950 [.dark_&]:text-red-200',
};
export type BadgeProps = ComponentPropsWithRef<'span'> & { tone?: keyof typeof tones };
export function Badge({ tone = 'neutral', className = '', ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]} ${className}`}
    />
  );
}
