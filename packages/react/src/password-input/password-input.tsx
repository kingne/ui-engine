'use client';

import { type PasswordInputAttributes, PasswordInputField } from './password-input-field';
import { PasswordInputToggle } from './password-input-toggle';
import { type UsePasswordInputOptions, usePasswordInput } from './use-password-input';

export type PasswordInputProps = UsePasswordInputOptions &
  PasswordInputAttributes & {
    showLabel?: string;
    hideLabel?: string;
    toggleClassName?: string;
    'data-ui-motion'?: string;
  };

export function PasswordInput(props: PasswordInputProps) {
  const password = usePasswordInput(props);
  const {
    id,
    disabled,
    readOnly,
    value,
    defaultValue,
    onValueChange,
    showLabel,
    hideLabel,
    toggleClassName,
    'data-ui-motion': motion,
    ...input
  } = props;
  return (
    <>
      <PasswordInputField password={password} data-ui-motion={motion} {...input} />
      <PasswordInputToggle password={password} data-ui-motion={motion} className={toggleClassName}>
        {password.visible ? hideLabel : showLabel}
      </PasswordInputToggle>
    </>
  );
}
