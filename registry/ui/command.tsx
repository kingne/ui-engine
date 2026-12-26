'use client';
import { type CommandProps, Command as HeadlessCommand } from '@kingne/ui-engine-react';

export function Command({ className = '', ...props }: CommandProps) {
  return (
    <HeadlessCommand
      {...props}
      className={`w-full max-w-sm overflow-hidden rounded-xl border border-border bg-background text-sm text-foreground shadow-xs
  [&>input]:w-full [&>input]:border-b [&>input]:border-border [&>input]:px-4 [&>input]:py-3 [&>input]:outline-none [&>input:focus]:border-primary
  [&>[role=listbox]]:max-h-64 [&>[role=listbox]]:overflow-auto [&>[role=listbox]]:p-1
  [&_[role=option]]:flex [&_[role=option]]:w-full [&_[role=option]]:cursor-pointer [&_[role=option]]:items-center [&_[role=option]]:justify-between [&_[role=option]]:rounded-lg [&_[role=option]]:px-3 [&_[role=option]]:py-2
  [&_[role=option][data-active]]:bg-muted [&_[role=option]:enabled:hover]:bg-primary/10 [&_[role=option]:disabled]:cursor-not-allowed [&_[role=option]:disabled]:opacity-50
  [&_[role=option]>span]:text-xs [&_[role=option]>span]:text-muted-foreground [&>[role=status]]:p-4 ${className}`}
    />
  );
}
