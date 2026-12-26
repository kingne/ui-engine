'use client';

import { ListboxOption, type SelectOptionProps } from '../select/select-option';
import type { UseComboboxReturn } from './use-combobox';

export type ComboboxOptionProps = Omit<SelectOptionProps, 'select'> & {
  combobox: UseComboboxReturn;
};

export function ComboboxOption({ combobox, ...props }: ComboboxOptionProps) {
  return <ListboxOption {...props} select={combobox} />;
}
