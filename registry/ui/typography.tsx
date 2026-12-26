import type { ComponentPropsWithRef } from 'react';

export type TypographyProps = ComponentPropsWithRef<'div'>;

export function Typography({ className = '', ...props }: TypographyProps) {
  return (
    <div
      {...props}
      className={`min-w-0 space-y-3 text-sm leading-6 text-foreground [overflow-wrap:anywhere]
        [&>h1]:text-3xl [&>h2]:text-2xl [&>h3]:text-lg [&>h4]:text-base
        [&>:is(h1,h2,h3,h4,h5,h6)]:font-semibold [&>:is(h1,h2,h3,h4,h5,h6)]:tracking-tight
        [&>ol]:list-decimal [&>ul]:list-disc [&>:is(ul,ol)]:ps-5
        [&>blockquote]:border-s-2 [&>blockquote]:border-primary [&>blockquote]:ps-3 [&>blockquote]:text-muted-foreground
        [&>p>a]:text-primary [&>p>a]:underline [&>p>a]:underline-offset-4
        [&>p>code]:rounded [&>p>code]:bg-muted [&>p>code]:px-1 [&>p>code]:font-mono ${className}`}
    />
  );
}
