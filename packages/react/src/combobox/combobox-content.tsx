'use client';

import { ListboxContent, type SelectContentProps } from '../select/select-content';
import type { UseComboboxReturn } from './use-combobox';

export type ComboboxContentProps = Omit<SelectContentProps, 'select'> & {
  combobox: UseComboboxReturn;
};

export function ComboboxContent({ combobox, ...props }: ComboboxContentProps) {
  return <ListboxContent {...props} select={combobox} />;
}
