import { Alert as HeadlessAlert, type AlertProps as HeadlessAlertProps } from '@kingne/ui-engine-react';
import { tones } from './badge';

export type AlertProps = HeadlessAlertProps & { tone?: keyof typeof tones };
export function Alert({ tone = 'accent', className = '', ...props }: AlertProps) {
  return (
    <HeadlessAlert
      {...props}
      className={`rounded-lg px-4 py-3 text-sm leading-6 ${tones[tone]} ${className}`}
    />
  );
}
