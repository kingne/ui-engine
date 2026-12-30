'use client';

import {
  type CascadeSelectProps,
  type CascadeSelectRootProps,
  CascadeSelect as HeadlessCascadeSelect,
  CascadeSelectRoot as HeadlessCascadeSelectRoot,
} from '@kingne/ui-engine-react';
import { cascaderContentStyles } from './cascader';
import { selectTriggerClassName } from './select';
import { treeSelectContentStyles } from './tree-select';

export function CascadeSelectRoot({ className = '', ...props }: CascadeSelectRootProps) {
  return (
    <HeadlessCascadeSelectRoot {...props} className={`flex min-w-0 flex-wrap gap-2 ${className}`} />
  );
}

export function CascadeSelect({
  className = '',
  triggerClassName = '',
  clearClassName = '',
  contentProps = {},
  ...props
}: CascadeSelectProps) {
  const styles = props.mode === 'tree' ? treeSelectContentStyles : cascaderContentStyles;
  return (
    <HeadlessCascadeSelect
      {...props}
      className={`min-w-0 [&>[data-cascade-control]]:flex [&>[data-cascade-control]]:items-center ${className}`}
      triggerClassName={`${selectTriggerClassName} min-w-0 [&>span]:truncate data-clearable:[&>span]:me-7 ${triggerClassName}`}
      clearClassName={`relative -ms-14 me-7 grid size-7 shrink-0 cursor-pointer place-items-center rounded-full
        text-lg leading-none text-muted-foreground hover:bg-muted hover:text-foreground
        focus-visible:outline-2 focus-visible:outline-primary ${clearClassName}`}
      contentProps={{
        'data-ui-motion': 'panel-enter',
        ...contentProps,
        ...styles(contentProps),
      }}
    />
  );
}
