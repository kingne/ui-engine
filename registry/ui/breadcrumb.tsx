import { type BreadcrumbProps, Breadcrumb as HeadlessBreadcrumb } from '@kingne/ui-engine-react';

export function Breadcrumb({ className = '', separator = '›', ...props }: BreadcrumbProps) {
  return (
    <HeadlessBreadcrumb
      {...props}
      separator={separator}
      className={`text-sm text-muted-foreground
    [&>ol]:flex [&>ol]:flex-wrap [&>ol]:gap-2 [&_li]:inline-flex [&_li]:items-center [&_li]:gap-2
    [&_a:hover]:text-primary [&_a:hover]:underline [&_[aria-current]]:font-medium [&_[aria-current]]:text-foreground ${className}`}
    />
  );
}
