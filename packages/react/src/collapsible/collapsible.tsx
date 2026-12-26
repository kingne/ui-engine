'use client';

import {
  type ComponentPropsWithRef,
  type ReactNode,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from 'react';
import {
  type UseCollapsibleOptions,
  type UseCollapsibleReturn,
  useCollapsible,
} from './use-collapsible';

export type CollapsibleTriggerProps = Omit<
  ComponentPropsWithRef<'button'>,
  keyof UseCollapsibleReturn['triggerAttributes']
> & { collapsible: UseCollapsibleReturn };

export function CollapsibleTrigger({
  collapsible,
  ref,
  onClick,
  ...button
}: CollapsibleTriggerProps) {
  const { triggerRef } = collapsible;
  useImperativeHandle<HTMLButtonElement | null, HTMLButtonElement | null>(
    ref,
    () => triggerRef.current,
    [triggerRef],
  );
  return (
    <button
      {...button}
      {...collapsible.triggerAttributes}
      ref={triggerRef}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) collapsible.toggle();
      }}
    />
  );
}

export type CollapsibleContentProps = Omit<
  ComponentPropsWithRef<'div'>,
  keyof UseCollapsibleReturn['contentAttributes']
> & { collapsible: UseCollapsibleReturn };

export function CollapsibleContent({ collapsible, ref, ...panel }: CollapsibleContentProps) {
  const element = useRef<HTMLDivElement>(null);
  const { open, triggerRef } = collapsible;
  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(ref, () => element.current, []);
  // A parent can collapse the section while focus is still inside it.
  useLayoutEffect(() => {
    const node = element.current;
    if (!node || open) return;
    const root = node.getRootNode() as Document | ShadowRoot;
    if (node.contains(root.activeElement)) triggerRef.current?.focus();
  }, [open, triggerRef]);
  return <div {...panel} {...collapsible.contentAttributes} ref={element} />;
}

export type CollapsibleProps = UseCollapsibleOptions &
  Omit<ComponentPropsWithRef<'div'>, 'onToggle'> & {
    trigger: ReactNode;
    triggerClassName?: string;
    contentClassName?: string;
    'data-ui-motion'?: string;
  };

export function Collapsible({
  trigger,
  triggerClassName,
  contentClassName,
  children,
  'data-ui-motion': motion,
  ...props
}: CollapsibleProps) {
  const collapsible = useCollapsible(props);
  const { open, defaultOpen, onOpenChange, disabled, ...root } = props;
  return (
    <div {...root}>
      <CollapsibleTrigger collapsible={collapsible} className={triggerClassName}>
        {trigger}
      </CollapsibleTrigger>
      <CollapsibleContent
        collapsible={collapsible}
        className={contentClassName}
        data-ui-motion={motion}
      >
        {children}
      </CollapsibleContent>
    </div>
  );
}
