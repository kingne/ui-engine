import { Progress as HeadlessProgress, type ProgressProps } from '@kingne/ui-engine-react';

export function Progress({ className = '', ...props }: ProgressProps) {
  return (
    <HeadlessProgress
      {...props}
      className={`block h-2 w-full overflow-hidden rounded-full accent-primary
    [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary
    [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary ${className}`}
    />
  );
}
