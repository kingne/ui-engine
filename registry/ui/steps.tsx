import { Steps as HeadlessSteps, type StepsProps } from '@kingne/ui-engine-react';

const item = `relative flex min-w-0 gap-2.5 font-medium text-muted-foreground aria-[current=step]:text-foreground
  before:grid before:size-7 before:shrink-0 before:place-items-center before:rounded-full before:bg-muted before:content-[attr(data-number)]
  data-[state=complete]:before:bg-primary/10 data-[state=complete]:before:text-primary
  aria-[current=step]:before:bg-primary aria-[current=step]:before:text-primary-foreground
  after:absolute after:border-border last:after:hidden data-[state=complete]:after:border-primary/50
  [&>div]:min-w-0 [&>div]:wrap-anywhere [&>div>[data-description]]:mt-1 [&>div>[data-description]]:text-xs
  [&>div>[data-description]]:font-normal [&>div>[data-description]]:text-muted-foreground`;
const horizontal =
  'flex-1 flex-col items-center text-center after:start-[calc(50%+1.25rem)] after:top-3.5 after:w-[calc(100%-2.5rem)] after:border-t';
const vertical =
  'items-start pb-5 last:pb-0 after:start-3.5 after:top-9 after:bottom-2 after:border-s [&>div]:pt-1';

export function Steps({ className = '', itemClassName = '', ...props }: StepsProps) {
  return (
    <HeadlessSteps
      {...props}
      className={`flex min-w-0 text-sm data-[orientation=vertical]:flex-col ${className}`}
      itemClassName={`${item} ${props.orientation === 'vertical' ? vertical : horizontal} ${itemClassName}`}
    />
  );
}
