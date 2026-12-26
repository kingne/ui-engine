'use client';

import './animations.css';

import {
  ResizableHandle as HeadlessHandle,
  ResizablePanel as HeadlessPanel,
  Resizable as HeadlessResizable,
  type ResizableHandleProps,
  type ResizablePanelProps,
  type ResizableProps,
} from '@kingne/ui-engine-react';

const handle =
  'relative m-0 grid self-stretch place-items-center border-0 bg-muted select-none aria-[orientation=vertical]:w-3 aria-[orientation=vertical]:h-auto aria-[orientation=horizontal]:h-3 aria-[orientation=vertical]:cursor-col-resize aria-[orientation=horizontal]:cursor-row-resize focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-disabled:cursor-default aria-disabled:opacity-50 [&:not([aria-disabled=true]):hover]:bg-primary/20 before:rounded-full before:bg-muted-foreground/80 aria-[orientation=vertical]:before:h-6 aria-[orientation=vertical]:before:w-0.5 aria-[orientation=horizontal]:before:h-0.5 aria-[orientation=horizontal]:before:w-6';
const panel = 'bg-background text-sm text-foreground';

export function ResizableHandle({ className = '', ...props }: ResizableHandleProps) {
  return <HeadlessHandle data-ui-motion="colors" {...props} className={`${handle} ${className}`} />;
}
export function ResizablePanel({ className = '', ...props }: ResizablePanelProps) {
  return <HeadlessPanel {...props} className={`${panel} ${className}`} />;
}
export function Resizable({
  className = '',
  handleClassName = '',
  panelClassName = '',
  ...props
}: ResizableProps) {
  return (
    <HeadlessResizable
      {...props}
      className={`h-36 w-full min-w-0 overflow-hidden rounded-xl border border-border ${className}`}
      handleClassName={`${handle} ${handleClassName}`}
      panelClassName={`${panel} ${panelClassName}`}
    />
  );
}
