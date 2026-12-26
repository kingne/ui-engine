import { content } from './date-picker-styles';

export const panel = `${content} text-sm
  [&>[data-time-preview]]:pb-3 [&>[data-time-preview]]:text-center [&>[data-time-preview]]:text-lg [&>[data-time-preview]]:font-semibold [&>[data-time-preview]]:tabular-nums
  [&>[data-time-columns]]:grid [&>[data-time-columns]]:auto-cols-fr [&>[data-time-columns]]:grid-flow-col [&>[data-time-columns]]:gap-2
  [&>[data-time-columns]]:border-y [&>[data-time-columns]]:border-border [&>[data-time-columns]]:py-3
  [&_[aria-hidden]]:mb-2 [&_[aria-hidden]]:block [&_[aria-hidden]]:text-center [&_[aria-hidden]]:text-xs [&_[aria-hidden]]:text-muted-foreground
  [&>[data-time-actions]]:flex [&>[data-time-actions]]:justify-between [&>[data-time-actions]]:pt-3
  [&>[data-time-actions]>button]:rounded-lg [&>[data-time-actions]>button]:px-4 [&>[data-time-actions]>button]:py-1.5 [&>[data-time-actions]>button]:font-medium
  [&>[data-time-actions]>button:enabled]:cursor-pointer [&>[data-time-actions]>button:disabled]:opacity-40
  [&>[data-time-actions]>button:first-child:enabled:hover]:bg-muted
  [&>[data-time-actions]>button:last-child]:bg-primary [&>[data-time-actions]>button:last-child]:text-primary-foreground
  [&>[data-time-actions]>button:last-child:enabled:hover]:bg-primary/90
  [&>[data-time-actions]>button:focus-visible]:outline-2 [&>[data-time-actions]>button:focus-visible]:outline-offset-2 [&>[data-time-actions]>button:focus-visible]:outline-primary`;
export const column = `h-45 max-h-[40dvh] overflow-y-auto overscroll-contain rounded-lg [scrollbar-width:thin]
  focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary`;
export const option = `block h-9 w-full rounded-md text-center text-sm tabular-nums
  enabled:cursor-pointer enabled:hover:bg-muted aria-selected:bg-primary aria-selected:font-medium aria-selected:text-primary-foreground
  aria-selected:enabled:hover:bg-primary disabled:cursor-not-allowed disabled:opacity-35`;
