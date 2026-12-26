'use client';

import { type ComponentPropsWithRef, type ReactNode, useLayoutEffect, useRef } from 'react';
import { type UseResizableOptions, type UseResizableReturn, useResizable } from './use-resizable';

export type ResizablePanelProps = Omit<ComponentPropsWithRef<'div'>, 'id'> & {
  resizable: UseResizableReturn;
  side: 'first' | 'second';
};

export function ResizablePanel({ resizable, side, style, ...panel }: ResizablePanelProps) {
  const first = side === 'first';
  const share = first ? resizable.value : 100 - resizable.value;
  return (
    <div
      {...panel}
      id={first ? resizable.firstId : undefined}
      inert={share === 0 || panel.inert}
      style={{ minWidth: 0, minHeight: 0, overflow: 'auto', ...style, flex: `${share} 1 0px` }}
    />
  );
}

export type ResizableHandleProps = Omit<
  ComponentPropsWithRef<'hr'>,
  'children' | 'role' | keyof UseResizableReturn['handleAttributes'] | 'aria-label'
> & {
  resizable: UseResizableReturn;
  label: string;
};

function isRtl(node: HTMLElement) {
  return (
    (node.closest('[dir]')?.getAttribute('dir') ??
      node.ownerDocument.defaultView?.getComputedStyle(node).direction) === 'rtl'
  );
}

type Drag = {
  node: HTMLElement;
  id: number;
  start: number;
  value: number;
  percentPerPixel: number;
};

function release(drag: Drag) {
  if (drag.node.hasPointerCapture(drag.id)) drag.node.releasePointerCapture(drag.id);
}

export function ResizableHandle({
  resizable,
  label,
  style,
  onKeyDown,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  ...props
}: ResizableHandleProps) {
  const drag = useRef<Drag | null>(null);
  const horizontal = resizable.orientation === 'horizontal';
  // A change of axis or a disabled handle ends pointer capture before the next paint.
  // biome-ignore lint/correctness/useExhaustiveDependencies: both changes invalidate the drag origin
  useLayoutEffect(
    () => () => {
      if (drag.current) release(drag.current);
      drag.current = null;
    },
    [horizontal, resizable.disabled],
  );

  function stop(pointerId: number) {
    if (drag.current?.id !== pointerId) return;
    const active = drag.current;
    drag.current = null;
    release(active);
  }

  return (
    <hr
      {...props}
      {...resizable.handleAttributes}
      aria-label={label}
      style={{ ...style, flex: 'none', touchAction: resizable.disabled ? 'auto' : 'none' }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) return;
        if (resizable.move(event.key, isRtl(event.currentTarget))) event.preventDefault();
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (event.defaultPrevented || resizable.disabled || event.button !== 0 || drag.current)
          return;
        const node = event.currentTarget;
        const parent = node.parentElement;
        if (!parent) return;
        const span = horizontal
          ? parent.clientWidth - node.offsetWidth
          : parent.clientHeight - node.offsetHeight;
        if (span <= 0) return;
        node.setPointerCapture(event.pointerId);
        node.focus({ preventScroll: true });
        drag.current = {
          node,
          id: event.pointerId,
          start: horizontal ? event.clientX : event.clientY,
          value: resizable.value,
          percentPerPixel: (horizontal && isRtl(node) ? -100 : 100) / span,
        };
        event.preventDefault();
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        const active = drag.current;
        if (!active || active.id !== event.pointerId || event.defaultPrevented) return;
        const current = horizontal ? event.clientX : event.clientY;
        resizable.setValue(active.value + (current - active.start) * active.percentPerPixel);
      }}
      onPointerUp={(event) => {
        stop(event.pointerId);
        onPointerUp?.(event);
      }}
      onPointerCancel={(event) => {
        stop(event.pointerId);
        onPointerCancel?.(event);
      }}
      onLostPointerCapture={(event) => {
        stop(event.pointerId);
        onLostPointerCapture?.(event);
      }}
    />
  );
}

export type ResizableProps = UseResizableOptions &
  Omit<ComponentPropsWithRef<'div'>, keyof UseResizableOptions | 'children'> & {
    label: string;
    first: ReactNode;
    second: ReactNode;
    handleClassName?: string;
    panelClassName?: string;
  };

export function Resizable(props: ResizableProps) {
  const resizable = useResizable(props);
  const {
    label,
    first,
    second,
    handleClassName,
    panelClassName,
    value,
    defaultValue,
    onValueChange,
    orientation,
    min,
    max,
    disabled,
    step,
    style,
    ...root
  } = props;
  return (
    <div
      {...root}
      data-orientation={resizable.orientation}
      style={{ ...style, ...resizable.style }}
    >
      <ResizablePanel resizable={resizable} side="first" className={panelClassName}>
        {first}
      </ResizablePanel>
      <ResizableHandle resizable={resizable} label={label} className={handleClassName} />
      <ResizablePanel resizable={resizable} side="second" className={panelClassName}>
        {second}
      </ResizablePanel>
    </div>
  );
}
