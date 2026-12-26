'use client';

import { type ComponentPropsWithRef, useEffect, useRef, useState } from 'react';
import type { ToastMessage, UseToastReturn } from './use-toast';

export type ToastItemProps = Omit<ComponentPropsWithRef<'li'>, 'children'> & {
  toast: UseToastReturn;
  item: ToastMessage;
  closeLabel?: string | undefined;
};

export function ToastItem({
  toast,
  item,
  closeLabel = '关闭通知',
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  onKeyDown,
  ...props
}: ToastItemProps) {
  const { dismiss } = toast;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const remaining = useRef(item.duration);
  useEffect(() => {
    if (hovered || focused || item.duration === 0) return;
    const start = performance.now();
    const timer = setTimeout(() => dismiss(item.id), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (performance.now() - start));
    };
  }, [item, hovered, focused, dismiss]);

  return (
    <li
      {...props}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType !== 'touch') setHovered(true);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setHovered(false);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        setFocused(true);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        setFocused(false);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented && event.key === 'Escape') {
          event.preventDefault();
          dismiss(item.id);
        }
      }}
    >
      <span>{item.message}</span>
      <button type="button" aria-label={closeLabel} onClick={() => dismiss(item.id)}>
        ×
      </button>
    </li>
  );
}

export type ToastProps = Omit<ComponentPropsWithRef<'ol'>, 'children'> & {
  toast: UseToastReturn;
  itemClassName?: string;
  closeLabel?: string;
  'data-ui-motion'?: string;
};

export function Toast({
  toast,
  itemClassName,
  closeLabel,
  'data-ui-motion': motion,
  ...list
}: ToastProps) {
  return (
    <ol aria-live="polite" aria-label="通知" aria-relevant="additions" {...list}>
      {toast.items.map((item) => (
        <ToastItem
          key={item.id}
          toast={toast}
          item={item}
          closeLabel={closeLabel}
          className={itemClassName}
          data-ui-motion={motion}
        />
      ))}
    </ol>
  );
}
