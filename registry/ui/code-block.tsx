'use client';

import { type CodeBlockProps, CodeBlock as HeadlessCodeBlock } from '@kingne/ui-engine-react';

export function CodeBlock({ className = '', buttonClassName = '', ...props }: CodeBlockProps) {
  return (
    <HeadlessCodeBlock
      {...props}
      className={`min-w-0 max-w-full overflow-hidden rounded-xl border border-border bg-muted/60 text-start text-foreground
        [&>figcaption]:flex [&>figcaption]:items-center [&>figcaption]:gap-2 [&>figcaption]:border-b [&>figcaption]:border-border
        [&>figcaption]:px-3 [&>figcaption]:py-1.5 [&>figcaption]:text-xs [&>figcaption]:font-medium [&>figcaption]:text-muted-foreground
        [&>pre]:overflow-auto [&>pre]:p-4 [&>pre]:text-sm [&>pre]:leading-6 [&>pre:focus-visible]:outline-2 [&>pre:focus-visible]:-outline-offset-2 [&>pre:focus-visible]:outline-primary ${className}`}
      buttonClassName={`ms-auto min-h-7 cursor-pointer rounded-md px-2 hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary aria-disabled:cursor-wait ${buttonClassName}`}
    />
  );
}
