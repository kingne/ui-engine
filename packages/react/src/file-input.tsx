'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useRef } from 'react';

export type FileInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  | 'type'
  | 'value'
  | 'defaultValue'
  | 'readOnly'
  | 'children'
  | 'checked'
  | 'defaultChecked'
  | 'role'
> & {
  onFilesChange?: (files: readonly File[]) => void;
  clearable?: boolean;
  clearLabel?: string;
  clearClassName?: string;
};

export function FileInput({
  ref,
  onFilesChange,
  clearable,
  clearLabel = '清空文件',
  clearClassName,
  onChange,
  ...props
}: FileInputProps) {
  // The browser owns FileList, including form submission and reset.
  const element = useRef<HTMLInputElement>(null);
  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
    ref,
    () => element.current,
    [],
  );
  function clear() {
    const input = element.current;
    if (!input || input.disabled) return;
    input.focus();
    if (!input.files?.length) return;
    input.value = '';
    onFilesChange?.([]);
  }
  return (
    <>
      <input
        {...props}
        ref={element}
        type="file"
        onChange={(event) => {
          onChange?.(event);
          if (props.disabled || event.defaultPrevented || event.nativeEvent.defaultPrevented)
            return;
          onFilesChange?.(Array.from(event.currentTarget.files ?? []));
        }}
      />
      {clearable && (
        <button type="button" className={clearClassName} disabled={props.disabled} onClick={clear}>
          {clearLabel}
        </button>
      )}
    </>
  );
}
