import './animations.css';
import { Spinner as HeadlessSpinner, type SpinnerProps } from '@kingne/ui-engine-react';

export function Spinner({ className = '', ...props }: SpinnerProps) {
  return (
    <HeadlessSpinner
      data-ui-motion="spin"
      {...props}
      className={`inline-block size-5 rounded-full border-2
    border-primary border-r-transparent align-middle ${className}`}
    />
  );
}
