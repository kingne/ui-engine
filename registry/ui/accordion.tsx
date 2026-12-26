'use client';

import './animations.css';

import {
  type AccordionPanelProps,
  type AccordionProps,
  type AccordionTriggerProps,
  Accordion as HeadlessAccordion,
  AccordionPanel as HeadlessAccordionPanel,
  AccordionTrigger as HeadlessAccordionTrigger,
} from '@kingne/ui-engine-react';

const trigger = `flex w-full items-center justify-between gap-3 rounded-sm py-3 text-start text-sm font-medium
  enabled:cursor-pointer enabled:hover:text-primary aria-expanded:text-primary disabled:cursor-not-allowed disabled:opacity-45
  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
  after:me-1 after:size-2 after:shrink-0 after:rotate-45 after:border-e-2 after:border-b-2 aria-expanded:after:rotate-225`;
const panel = 'pb-4 text-sm leading-6 text-muted-foreground';

export function AccordionTrigger({ className = '', ...props }: AccordionTriggerProps) {
  return (
    <HeadlessAccordionTrigger
      data-ui-motion="colors"
      {...props}
      className={`${trigger} ${className}`}
    />
  );
}

export function AccordionPanel({ className = '', ...props }: AccordionPanelProps) {
  return (
    <HeadlessAccordionPanel
      data-ui-motion="panel-enter"
      {...props}
      className={`${panel} ${className}`}
    />
  );
}

export function Accordion({
  className = '',
  triggerClassName = '',
  panelClassName = '',
  ...props
}: AccordionProps) {
  return (
    <HeadlessAccordion
      data-ui-motion="accordion"
      {...props}
      className={`[&>div+*]:border-t [&>div+*]:border-border ${className}`}
      triggerClassName={`${trigger} ${triggerClassName}`}
      panelClassName={`${panel} ${panelClassName}`}
    />
  );
}
