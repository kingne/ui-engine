'use client';

import './animations.css';

import {
  PasswordInput as HeadlessPasswordInput,
  PasswordInputField as HeadlessPasswordInputField,
  PasswordInputToggle as HeadlessPasswordInputToggle,
  type PasswordInputFieldProps,
  type PasswordInputProps,
  type PasswordInputToggleProps,
} from '@kingne/ui-engine-react';
import { textInputClassName } from './text-input';

const toggle = `inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md px-2 py-1.5
  text-sm font-medium text-primary enabled:cursor-pointer enabled:hover:bg-muted
  focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50`;

export function PasswordInputField({ className = '', ...props }: PasswordInputFieldProps) {
  return (
    <HeadlessPasswordInputField
      data-ui-motion="colors"
      {...props}
      className={`${textInputClassName} ${className}`}
    />
  );
}

export function PasswordInputToggle({ className = '', ...props }: PasswordInputToggleProps) {
  return (
    <HeadlessPasswordInputToggle
      data-ui-motion="colors"
      {...props}
      className={`${toggle} ${className}`}
    />
  );
}

export function PasswordInput({
  className = '',
  toggleClassName = '',
  ...props
}: PasswordInputProps) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <HeadlessPasswordInput
        data-ui-motion="colors"
        {...props}
        className={`${textInputClassName} flex-1 ${className}`}
        toggleClassName={`${toggle} ${toggleClassName}`}
      />
    </div>
  );
}
