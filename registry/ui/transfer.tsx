'use client';

import './animations.css';

import {
  Transfer as HeadlessTransfer,
  TransferButton as HeadlessTransferButton,
  TransferList as HeadlessTransferList,
  type TransferButtonProps,
  type TransferItem,
  type TransferListProps,
  type TransferProps,
} from '@kingne/ui-engine-react';
import { checkboxClassName } from './checkbox';
import { textInputClassName } from './text-input';

const list = `min-w-0 rounded-xl border border-border bg-background p-4 text-sm text-foreground
  [&>legend]:float-left [&>legend]:mb-3 [&>legend]:flex [&>legend]:w-full [&>legend]:items-center [&>legend]:justify-between [&>legend]:font-semibold
  [&>legend>span]:rounded-full [&>legend>span]:bg-muted [&>legend>span]:px-2.5 [&>legend>span]:py-0.5 [&>legend>span]:text-xs [&>legend>span]:tabular-nums
  [&_label]:flex [&_label]:cursor-pointer [&_label]:items-center [&_label]:gap-3 [&_label:has(:disabled)]:cursor-not-allowed [&_label:has(:disabled)]:text-muted-foreground
  [&>label]:border-b [&>label]:border-border [&>label]:px-2 [&>label]:py-3 [&>label]:font-medium
  [&>label>span]:ml-auto [&>label>span]:text-xs [&>label>span]:text-muted-foreground [&>label>span]:tabular-nums
  [&>[data-items]]:mt-2 [&>[data-items]]:h-44 [&>[data-items]]:overflow-y-auto sm:[&>[data-items]]:h-56
  [&_[data-items]>label]:min-h-11 [&_[data-items]>label]:rounded-lg [&_[data-items]>label]:p-2 [&_[data-items]>label]:wrap-anywhere
  [&_[data-items]>label:has(:checked)]:bg-primary/10 [&_[data-items]>label:has(:enabled):hover]:bg-muted
  [&_p]:grid [&_p]:h-full [&_p]:place-content-center [&_p]:text-muted-foreground`;

const button = `inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium
  data-[to=target]:border-primary data-[to=target]:bg-primary data-[to=target]:text-primary-foreground
  enabled:cursor-pointer enabled:hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-45
  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
  [&>span[aria-hidden]]:rotate-90 [&>span[aria-hidden]]:text-lg sm:[&>span[aria-hidden]]:rotate-0`;

export function TransferList({
  className = '',
  searchClassName = '',
  checkboxClassName: checkbox = '',
  ...props
}: TransferListProps) {
  return (
    <HeadlessTransferList
      data-ui-motion="colors"
      {...props}
      className={`${list} ${className}`}
      searchClassName={`${textInputClassName} w-full ${searchClassName}`}
      checkboxClassName={`${checkboxClassName} ${checkbox}`}
    />
  );
}

export function TransferButton({ className = '', ...props }: TransferButtonProps) {
  return (
    <HeadlessTransferButton
      data-ui-motion="colors"
      {...props}
      className={`${button} ${className}`}
    />
  );
}

export function Transfer<Item extends TransferItem>({
  className = '',
  listClassName = '',
  searchClassName = '',
  checkboxClassName: checkbox = '',
  actionsClassName = '',
  buttonClassName = '',
  ...props
}: TransferProps<Item>) {
  return (
    <HeadlessTransfer
      data-ui-motion="colors"
      {...props}
      className={`grid min-w-0 items-center gap-4 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] ${className}`}
      listClassName={`${list} ${listClassName}`}
      searchClassName={`${textInputClassName} w-full ${searchClassName}`}
      checkboxClassName={`${checkboxClassName} ${checkbox}`}
      actionsClassName={`flex justify-center gap-3 sm:flex-col ${actionsClassName}`}
      buttonClassName={`${button} ${buttonClassName}`}
    />
  );
}
