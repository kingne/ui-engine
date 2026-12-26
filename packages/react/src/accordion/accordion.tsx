'use client';

import { type ComponentPropsWithRef, Fragment, type ReactNode } from 'react';
import { AccordionPanel } from './accordion-panel';
import { AccordionTrigger } from './accordion-trigger';
import { type AccordionOption, type UseAccordionOptions, useAccordion } from './use-accordion';

export interface AccordionItem extends AccordionOption {
  label: ReactNode;
  content: ReactNode;
}

export type AccordionProps = UseAccordionOptions<AccordionItem> &
  Omit<ComponentPropsWithRef<'div'>, 'children' | 'defaultValue'> & {
    headingLevel?: 2 | 3 | 4 | 5 | 6;
    triggerClassName?: string;
    panelClassName?: string;
  };

export function Accordion(props: AccordionProps) {
  const accordion = useAccordion(props);
  const {
    items,
    value,
    defaultValue,
    onValueChange,
    disabled,
    multiple,
    headingLevel = 3,
    triggerClassName,
    panelClassName,
    ...root
  } = props;
  const Heading = `h${headingLevel}` as const;
  return (
    <div {...root}>
      {items.map((item) => (
        <Fragment key={item.value}>
          <Heading>
            <AccordionTrigger accordion={accordion} value={item.value} className={triggerClassName}>
              {item.label}
            </AccordionTrigger>
          </Heading>
          <AccordionPanel accordion={accordion} value={item.value} className={panelClassName}>
            {item.content}
          </AccordionPanel>
        </Fragment>
      ))}
    </div>
  );
}
