import { AsyncField, Field, subscribeAll } from '@kingne/ui-engine-core';
import {
  type AccordionPanelProps,
  type AccordionTriggerProps,
  type AlertDialogProps,
  type CalendarProps,
  type CascadeSelectProps,
  type CascaderContentProps,
  type CascaderProps,
  type CheckboxGroupItemProps,
  type CheckboxGroupProps,
  type CheckboxProps,
  type CheckboxState,
  type CollapsibleContentProps,
  type ComboboxInputProps,
  type ComboboxOptionProps,
  type ComboboxProps,
  type DateInputProps,
  type DatePickerProps,
  type DateRange,
  type DateRangePickerProps,
  type DateRangePickerTriggerProps,
  type DateTimePickerProps,
  type DateTimePickerTriggerProps,
  type DateTimeRange,
  type DateTimeRangePickerProps,
  type DateTimeRangePickerTriggerProps,
  type DialogContentProps,
  type DialogProps,
  type DropdownMenuItemProps,
  type DropdownMenuProps,
  type FileInputProps,
  type FormFieldProps,
  type MultiSelectProps,
  type MultiSelectTriggerProps,
  type NumberInputProps,
  type OtpInputProps,
  type PaginationButtonProps,
  type PaginationProps,
  type PasswordInputProps,
  type PasswordInputToggleProps,
  type PopoverContentProps,
  type PopoverProps,
  type PortalProps,
  type ProgressProps,
  type RadioGroupItemProps,
  type RadioGroupProps,
  type RatingProps,
  type SelectProps,
  type SliderProps,
  type SpinnerProps,
  type StepsProps,
  type SwitchProps,
  type TableProps,
  type TableSortButtonProps,
  type TabsIndicatorProps,
  type TabsListProps,
  type TabsPanelProps,
  type TabsProps,
  type TabsTriggerProps,
  type TagsInputFieldProps,
  type TagsInputProps,
  type TextareaProps,
  type TextInputProps,
  type TimeInputProps,
  type TimePickerColumnProps,
  type TimePickerProps,
  type TimeRange,
  type TimeRangePickerProps,
  type TimeRangePickerTriggerProps,
  type ToggleProps,
  type TooltipContentProps,
  type TooltipProps,
  type TransferButtonProps,
  type TransferListProps,
  type TransferProps,
  type TreeItemProps,
  type TreeProps,
  type TreeSelectContentProps,
  type TreeSelectProps,
  useAccordion,
  useCascadeSelect,
  useCascader,
  useCheckbox,
  useCheckboxGroup,
  useCollapsible,
  useCombobox,
  useDateInput,
  useDateRangePicker,
  useDateTimePicker,
  useDateTimeRangePicker,
  useDialog,
  useDropdownMenu,
  useMultiSelect,
  useNumberInput,
  useOtpInput,
  usePagination,
  usePasswordInput,
  usePopover,
  useRadioGroup,
  useRowSelection,
  useSelect,
  useSlider,
  useSwitch,
  useTable,
  useTabs,
  useTagsInput,
  useTextarea,
  useTextInput,
  useTimePicker,
  useTimeRangePicker,
  useToggle,
  useTooltip,
  useTransfer,
  useTree,
  useTreeSelect,
} from '@kingne/ui-engine-react';
import type { DrawerProps, SegmentedControlProps } from '@kingne/ui-engine-react/ui';

export function useWorkflowTypesOnly() {
  const collapsible = useCollapsible({ defaultOpen: false });
  // @ts-expect-error The owner of controlled visibility must handle requests to change it.
  useCollapsible({ open: true });
  // @ts-expect-error The panel reads visibility from its shared hook.
  const hidden: CollapsibleContentProps = { collapsible, hidden: true };
  // @ts-expect-error A time input accepts a string, including the empty string.
  const time: TimeInputProps = { defaultValue: 930 };
  // @ts-expect-error Controlled time values require an onValueChange handler.
  const controlled: TimeInputProps = { value: '' };
  // @ts-expect-error Only the browser can populate the native file control.
  const file: FileInputProps = { value: 'my.pdf' };
  // @ts-expect-error Each field must pass its accessible attributes to a control.
  const field: FormFieldProps = { label: 'Name', children: 'name' };
  // @ts-expect-error The controlled score cannot have a separate default.
  const score: RatingProps = { legend: 'Rate', value: 2, defaultValue: 1, onValueChange() {} };
  // @ts-expect-error SegmentedControl inherits controlled radio group constraints.
  const segment: SegmentedControlProps = { legend: 'View', items: [], value: 'a' };
  // @ts-expect-error Steps identify the current item by value.
  const steps: StepsProps = { items: [], current: 1 };
  // @ts-expect-error Only physical drawer edges are supported.
  const drawer: DrawerProps = { trigger: 'Show', title: 'Title', side: 'center' };
  // @ts-expect-error Confirmation needs an action in addition to its description.
  const confirm: AlertDialogProps = { trigger: 'Show', title: 'Title', description: 'Details' };
  // @ts-expect-error Controlled confirmation needs an onOpenChange callback.
  const open: AlertDialogProps = {
    trigger: 'Show',
    title: 'Title',
    description: 'Details',
    open: true,
    onConfirm() {},
  };
  return { hidden, time, controlled, file, field, score, segment, steps, drawer, confirm, open };
}

export function useAccordionTypesOnly() {
  const items = [{ value: 'one' }] as const;
  const accordion = useAccordion({ items, defaultValue: ['one'] });
  // @ts-expect-error Controlled mode requires a change handler.
  useAccordion({ items, value: [] });
  // @ts-expect-error Controlled and default values are exclusive.
  useAccordion({ items, value: [], defaultValue: [], onValueChange() {} });
  // @ts-expect-error Only the accordion controls item availability.
  const button: AccordionTriggerProps = { accordion, value: 'one', disabled: true };
  // @ts-expect-error Visibility is derived from the expanded values.
  const panel: AccordionPanelProps = { accordion, value: 'one', hidden: true };
  return { button, panel };
}

export function useRadioGroupTypesOnly() {
  const items = [{ value: 'email', label: 'Email' }] as const;
  const group = useRadioGroup({ items, value: null, onValueChange() {} });
  // @ts-expect-error Controlled selections require a change handler.
  useRadioGroup({ items, value: 'email' });
  // @ts-expect-error Only one source of truth.
  useRadioGroup({ items, value: null, defaultValue: 'email', onValueChange() {} });
  // @ts-expect-error Selection belongs to the group.
  const checked: RadioGroupItemProps = { group, value: 'email', checked: true };
  // @ts-expect-error The group owns keyboard focus.
  const tab: RadioGroupItemProps = { group, value: 'email', tabIndex: 0 };
  // @ts-expect-error The group owns item availability.
  const disabled: RadioGroupItemProps = { group, value: 'email', disabled: false };
  // @ts-expect-error An accessible legend is required.
  const unnamed: RadioGroupProps = { items };
  return { group, checked, tab, disabled, unnamed };
}

export function useCheckboxGroupTypesOnly() {
  const items = [{ value: 'email', label: 'Email' }] as const;
  const group = useCheckboxGroup({ items, defaultValue: ['email'] });
  // @ts-expect-error Controlled selection requires a change handler.
  useCheckboxGroup({ items, value: [] });
  // @ts-expect-error Default and controlled selections cannot coexist.
  useCheckboxGroup({ items, value: [], defaultValue: [], onValueChange() {} });
  // @ts-expect-error The group owns item availability.
  const override: CheckboxGroupItemProps = { group, value: 'email', disabled: true };
  // @ts-expect-error The default fieldset requires an accessible legend.
  const unnamed: CheckboxGroupProps = { items };
  return { group, override, unnamed };
}

export function useCheckboxTypesOnly() {
  const checkbox = useCheckbox({ defaultChecked: 'indeterminate' });
  const controlled: CheckboxProps = {
    checked: 'indeterminate',
    onCheckedChange(_next: CheckboxState) {},
  };
  // @ts-expect-error A controlled checkbox requires a change handler.
  useCheckbox({ checked: false });
  // @ts-expect-error Only one owner can set the checked state.
  useCheckbox({ checked: true, defaultChecked: false, onCheckedChange() {} });
  // @ts-expect-error Mixed state has one canonical value.
  useCheckbox({ defaultChecked: 'mixed' });
  // @ts-expect-error The native input owns the checkbox semantics.
  const override: CheckboxProps = { 'aria-checked': 'mixed' };
  // @ts-expect-error The input type is fixed.
  const type: CheckboxProps = { type: 'radio' };
  return { checkbox, controlled, override, type };
}

export function useCascadeSelectTypesOnly() {
  const items = [{ value: 'a', label: 'A', children: [{ value: 'b', label: 'B' }] }] as const;
  const cascade = useCascadeSelect({ items, value: [], onValueChange: (path) => path.join('/') });
  // @ts-expect-error Controlled paths require a change handler.
  useCascadeSelect({ items, value: ['a'] });
  // @ts-expect-error A path has only one owner.
  useCascadeSelect({ items, value: [], defaultValue: [], onValueChange() {} });
  // @ts-expect-error A path is an array, even for a single level.
  useCascadeSelect({ items, defaultValue: 'a' });
  // @ts-expect-error The group needs an accessible name.
  const unnamed: CascadeSelectProps = { items };
  // @ts-expect-error Only the tree and menu layouts are supported.
  const invalid: CascadeSelectProps = { items, 'aria-label': 'Place', mode: 'flat' };
  const base = { items, 'aria-label': 'Place', multiple: true } as const;
  const multi: CascadeSelectProps = {
    items,
    'aria-label': 'Place',
    multiple: true,
    value: [['a', 'b']],
    onValueChange: (paths) => paths.map((path) => path.join('/')),
  };
  // @ts-expect-error A controlled multi-selection requires a change handler.
  const missing: CascadeSelectProps = { ...base, value: [] };
  // @ts-expect-error Multi-selection needs an array of paths.
  const flat: CascadeSelectProps = { ...base, defaultValue: ['a', 'b'] };
  // @ts-expect-error Controlled and uncontrolled paths are mutually exclusive.
  const both: CascadeSelectProps = { ...base, value: [], defaultValue: [], onValueChange() {} };
  return { cascade, unnamed, invalid, multi, missing, flat, both };
}

export function useSelectTypesOnly() {
  const items = [{ value: 'a', label: 'A' }];
  const select = useSelect({ items, value: null, onValueChange() {}, defaultOpen: true });
  // @ts-expect-error A controlled value needs a change handler.
  useSelect({ items, value: 'a' });
  // @ts-expect-error Controlled visibility needs its own change handler.
  useSelect({ items, open: false });
  // @ts-expect-error The current and default values are mutually exclusive.
  useSelect({ items, value: 'a', defaultValue: 'a', onValueChange() {} });
  // @ts-expect-error A placeholder alone is not an accessible name.
  const unnamed: SelectProps = { items, placeholder: 'Choose' };
  return { select, unnamed };
}

export function useDropdownMenuTypesOnly() {
  const items = [{ value: 'archive', label: 'Archive' }];
  const menu = useDropdownMenu({ items, defaultOpen: true });
  // @ts-expect-error Controlled menus require a change handler.
  useDropdownMenu({ items, open: true });
  // @ts-expect-error Controlled and uncontrolled modes are mutually exclusive.
  const conflict: DropdownMenuProps = {
    items,
    trigger: 'More',
    open: true,
    defaultOpen: false,
    onOpenChange() {},
  };
  // @ts-expect-error The item list owns availability for rendering and keyboard navigation.
  const disabled: DropdownMenuItemProps = { menu, value: 'archive', disabled: true };
  // @ts-expect-error The default combination needs a label for each item.
  const missing: DropdownMenuProps = { trigger: 'More', items: [{ value: 'archive' }] };
  return { conflict, disabled, missing };
}

export function useTooltipTypesOnly() {
  const tooltip = useTooltip({ defaultOpen: false });
  // @ts-expect-error Controlled tooltips require a change handler.
  useTooltip({ open: true });
  // @ts-expect-error Only one owner can determine visibility.
  const conflict: TooltipProps = {
    trigger: 'Pin',
    open: true,
    defaultOpen: true,
    onOpenChange() {},
  };
  // @ts-expect-error Tooltip content must stay out of the tab order.
  const focusable: TooltipContentProps = { tooltip, tabIndex: 0 };
  return { conflict, focusable };
}

export function usePopoverTypesOnly() {
  const popover = usePopover({ open: false, onOpenChange() {} });
  // @ts-expect-error Controlled popovers require a change handler.
  usePopover({ open: false });
  // @ts-expect-error The default component also forbids conflicting modes.
  const conflict: PopoverProps = {
    trigger: 'Open',
    title: 'Details',
    open: true,
    defaultOpen: true,
    onOpenChange() {},
  };
  // @ts-expect-error Standalone content needs an accessible name.
  const unnamed: PopoverContentProps = { popover };
  // @ts-expect-error The content manages its own visibility.
  const override: PopoverContentProps = { popover, 'aria-label': 'Details', hidden: true };
  return { conflict, unnamed, override };
}

export function useDialogTypesOnly() {
  const dialog = useDialog({ open: false, onOpenChange() {} });
  // @ts-expect-error Controlled dialogs require a change handler.
  useDialog({ open: false });
  // @ts-expect-error There must be a single owner of the open state.
  useDialog({ open: true, defaultOpen: true, onOpenChange() {} });
  // @ts-expect-error The default combination needs a title.
  const missing: DialogProps = { trigger: 'Open' };
  // @ts-expect-error Standalone content needs an accessible name.
  const unnamed: DialogContentProps = { dialog };
  // @ts-expect-error Native open bypasses the modal lifecycle.
  const native: DialogContentProps = { dialog, 'aria-label': 'Details', open: true };
  return { missing, unnamed, native };
}

export function checkTypesOnly() {
  // @ts-expect-error Portal receives the target node, not a selector.
  const invalidTarget: PortalProps = { container: '#portal-root', children: 'Message' };
  void invalidTarget;
  const f = new Field(0);
  // @ts-expect-error Async listeners are not synchronous.
  f.subscribe(async () => {});
  // @ts-expect-error Async updaters cannot replace a number.
  f.update(async (n) => n + 1);
  const task = new AsyncField(async (_, key: string) => key.length);
  const sources = [f, task] as const;
  subscribeAll(sources, () => {});
  subscribeAll(sources, (count, state) => {
    count.toFixed();
    if (state.status === 'success') state.data.toFixed();
    // @ts-expect-error The first source supplies a number.
    count.toUpperCase();
  });
  subscribeAll([f, new Field(''), f], (first, text, last) => {
    text.toUpperCase();
    (first + last).toFixed();
  });
  // @ts-expect-error The listener cannot require more arguments than the input supplies.
  subscribeAll([f], (_first: number, _second: number) => {});
  // @ts-expect-error The listener must accept the source value type.
  subscribeAll([f], (_value: string) => {});
  // @ts-expect-error Group listeners must also be synchronous.
  subscribeAll(sources, async () => {});
  // @ts-expect-error Wrong task argument.
  task.run(3);
  // @ts-expect-error Task state is read-only.
  task.set(2);
  const snapshot = task.get();
  // @ts-expect-error Success is required before accessing data.
  snapshot.data;
}

export function useToggleTypesOnly() {
  useToggle();
  useToggle({ pressed: false, onPressedChange() {} });
  // @ts-expect-error The parent must handle change requests for controlled state.
  useToggle({ pressed: false });
  // @ts-expect-error Only one source of truth is allowed.
  useToggle({ pressed: true, defaultPressed: true, onPressedChange() {} });
  // @ts-expect-error Both the component and hook enforce the same contract.
  const conflict: ToggleProps = { pressed: false, defaultPressed: false, onPressedChange() {} };
  // @ts-expect-error The button owns aria-pressed.
  const override: ToggleProps = { 'aria-pressed': true };
  return { conflict, override };
}

export function useTextareaTypesOnly() {
  const text = useTextarea({ defaultValue: 'a\nb' });
  // @ts-expect-error A controlled textarea must have a change handler.
  useTextarea({ value: '' });
  // @ts-expect-error Only one source of truth.
  useTextarea({ value: '', defaultValue: 'a', onValueChange() {} });
  // @ts-expect-error The textarea has no input type.
  const type: TextareaProps = { type: 'text' };
  // @ts-expect-error Text belongs in value or defaultValue.
  const children: TextareaProps = { children: 'text' };
  // @ts-expect-error The value must be a string.
  const value: TextareaProps = { defaultValue: 1 };
  // @ts-expect-error The hook exposes only textarea attributes.
  text.attributes.type;
  return { text, type, children, value };
}

export function useTextInputTypesOnly() {
  const text = useTextInput({ value: '', onValueChange() {} });
  // @ts-expect-error An empty string is a controlled value and needs a callback.
  useTextInput({ value: '' });
  // @ts-expect-error Controlled and default values are exclusive.
  useTextInput({ value: '', defaultValue: 'title', onValueChange() {} });
  // @ts-expect-error A text value is always a string.
  const numeric: TextInputProps = { defaultValue: 42 };
  // @ts-expect-error The input owns its native type.
  const type: TextInputProps = { type: 'file' };
  // @ts-expect-error Clearing a text input produces an empty string.
  text.setValue(null);
  return { text, numeric, type };
}

export function useNumberInputTypesOnly() {
  const number = useNumberInput({ value: null, step: 'any', onValueChange() {} });
  // @ts-expect-error Controlled inputs require a change handler, including an empty value.
  useNumberInput({ value: null });
  // @ts-expect-error Controlled and uncontrolled values cannot coexist.
  useNumberInput({ value: 0, defaultValue: 1, onValueChange() {} });
  // @ts-expect-error A cleared input reports null.
  const handler: NumberInputProps = { onValueChange: (value: number) => value };
  // @ts-expect-error The input owns its native type.
  const type: NumberInputProps = { type: 'text' };
  // @ts-expect-error Native values are numeric or null.
  const value: NumberInputProps = { defaultValue: '5' };
  // @ts-expect-error The native input exposes its actual value.
  const aria: NumberInputProps = { 'aria-valuenow': 2 };
  return { number, handler, type, value, aria };
}

export function useSliderTypesOnly() {
  const slider = useSlider({ defaultValue: 0, step: 0.1 });
  // @ts-expect-error Controlled mode requires a change handler.
  useSlider({ value: 0 });
  // @ts-expect-error Controlled and default values are exclusive.
  useSlider({ value: 0, defaultValue: 1, onValueChange() {} });
  // @ts-expect-error Slider takes numeric steps.
  const step: SliderProps = { step: 'any' };
  // @ts-expect-error The native input type is fixed.
  const type: SliderProps = { type: 'text' };
  // @ts-expect-error The native input exposes its actual value.
  const aria: SliderProps = { 'aria-valuenow': 2 };
  // @ts-expect-error Value notifications contain a number.
  const handler: SliderProps = { onValueChange: (next: string) => next };
  return { slider, step, type, aria, handler };
}

export function useSwitchTypesOnly() {
  useSwitch();
  useSwitch({ checked: false, onCheckedChange() {} });
  // @ts-expect-error Controlled switches require a change handler.
  useSwitch({ checked: true });
  // @ts-expect-error The hook accepts only one source of truth.
  useSwitch({ checked: true, defaultChecked: false, onCheckedChange() {} });
  // @ts-expect-error Switch always renders a checkbox.
  const type: SwitchProps = { type: 'button' };
  // @ts-expect-error Native checked state owns the accessible value.
  const override: SwitchProps = { 'aria-checked': true };
  // @ts-expect-error The component also forbids conflicting modes.
  const conflict: SwitchProps = { checked: false, defaultChecked: true, onCheckedChange() {} };
  return { type, override, conflict };
}

export function useTabsTypesOnly() {
  const items = [{ value: 'a', label: 'A', content: 'One' }] as const;
  const tabs = useTabs({ items, value: 'a', onValueChange() {} });
  tabs.select('a');
  // @ts-expect-error Controlled tabs require a change handler.
  useTabs({ items, value: 'a' });
  // @ts-expect-error Only one source of truth is allowed.
  useTabs({ items, value: 'a', defaultValue: 'a', onValueChange() {} });
  // @ts-expect-error A tab list needs a name.
  const unnamed: TabsProps = { items };
  // @ts-expect-error The component must also enforce the controlled contract.
  const controlled: TabsProps = { items, value: 'a', 'aria-label': 'Demo' };
  // @ts-expect-error A standalone list also needs an accessible name.
  const list: TabsListProps = { tabs };
  // @ts-expect-error The trigger must use the disabled state from items.
  const trigger: TabsTriggerProps = { tabs, value: 'a', disabled: true };
  // @ts-expect-error The panel cannot override visibility managed by tabs.
  const panel: TabsPanelProps = { tabs, value: 'a', hidden: true };
  // @ts-expect-error The decorative indicator must stay out of keyboard navigation.
  const indicator: TabsIndicatorProps = { tabs, tabIndex: 0 };
  return { unnamed, controlled, list, trigger, panel, indicator };
}

export function useComboboxTypesOnly() {
  const items = [{ value: 'a', label: 'Alpha', alias: 'A' }];
  const combobox = useCombobox({ items, filter: (item, query) => item.alias === query });
  // @ts-expect-error Controlled values need a change handler.
  useCombobox({ items, value: null });
  // @ts-expect-error Controlled visibility needs a change handler.
  useCombobox({ items, open: true });
  // @ts-expect-error Only one source of truth for the selection.
  useCombobox({ items, value: 'a', defaultValue: 'a', onValueChange() {} });
  // @ts-expect-error An accessible name is required.
  const unnamed: ComboboxProps = { items };
  // @ts-expect-error The combobox owns the search input.
  const input: ComboboxInputProps = { combobox, 'aria-label': 'Search', value: 'a' };
  // @ts-expect-error Disabled state is defined on items.
  const option: ComboboxOptionProps = { combobox, value: 'a', disabled: true };
  return { unnamed, input, option };
}

export function usePaginationTypesOnly() {
  const pagination = usePagination({ pageCount: 8, defaultPage: 2 });
  pagination.goTo('previous');
  pagination.goTo(4);
  // @ts-expect-error Controlled pagination requires a change handler.
  usePagination({ pageCount: 8, page: 2 });
  // @ts-expect-error Only one source of truth for the current page.
  usePagination({ pageCount: 8, page: 2, defaultPage: 3, onPageChange() {} });
  // @ts-expect-error Navigation needs an accessible name.
  const unnamed: PaginationProps = { pageCount: 8 };
  // @ts-expect-error Ellipses are decorative, not action targets.
  pagination.goTo('start-ellipsis');
  // @ts-expect-error Button availability comes from pagination.
  const button: PaginationButtonProps = { pagination, page: 2, disabled: false };
  return { unnamed, button };
}

export function useTimePickerTypesOnly() {
  const picker = useTimePicker({
    value: '11:35:10',
    step: 5,
    onValueChange: (time) => time.slice(0, 5),
  });
  // @ts-expect-error The trigger and dialog need an accessible name.
  const unnamed: TimePickerProps = { defaultValue: '12:45' };
  // @ts-expect-error A controlled value requires its own change handler.
  useTimePicker({ value: '' });
  // @ts-expect-error A committed time cannot have two owners.
  useTimePicker({ value: '12:00', defaultValue: '13:00', onValueChange() {} });
  // @ts-expect-error Visibility can be controlled independently.
  useTimePicker({ open: true });
  // @ts-expect-error A column represents a clock unit.
  const invalid: TimePickerColumnProps = { picker, unit: 'day' };
  // @ts-expect-error The step is expressed in seconds.
  useTimePicker({ step: '15m' });
  return { unnamed, invalid };
}

export function useTimeRangePickerTypesOnly() {
  const shift: TimeRange = ['23:30', '01:00'];
  const picker = useTimeRangePicker({
    value: null,
    onValueChange: (next) => next?.join('/'),
    step: 900,
    isTimeDisabled: (time) => time === '02:00',
  });
  const column: TimePickerColumnProps = { picker, unit: 'hour' };
  picker.selectRange(shift);
  // @ts-expect-error Both the trigger and the dialog need a name.
  const unnamed: TimeRangePickerProps = { defaultValue: shift };
  // @ts-expect-error The range is committed as a pair.
  useTimeRangePicker({ defaultValue: ['09:00'] });
  // @ts-expect-error A controlled empty range requires its own change handler.
  useTimeRangePicker({ value: null });
  // @ts-expect-error The range has one owner.
  useTimeRangePicker({ value: shift, defaultValue: null, onValueChange() {} });
  // @ts-expect-error Controlled visibility requires a separate change handler.
  useTimeRangePicker({ open: false });
  // @ts-expect-error A column can edit one of the two endpoints.
  picker.setActive('middle');
  // @ts-expect-error The trigger reads disabled from the picker.
  const trigger: TimeRangePickerTriggerProps = { picker, label: 'Shift', disabled: true };
  return { unnamed, trigger, column };
}

export function useDateRangePickerTypesOnly() {
  const dates: DateRange = ['2028-02-28', '2028-03-02'];
  const picker = useDateRangePicker({
    value: null,
    onValueChange: (range) => range?.join('/'),
    shortcuts: [{ label: 'Stay', value: dates }],
  });
  // @ts-expect-error Both the trigger and dialog need an accessible name.
  const unnamed: DateRangePickerProps = { defaultValue: dates };
  // @ts-expect-error A single day is an unfinished selection.
  useDateRangePicker({ defaultValue: ['2028-03-01'] });
  // @ts-expect-error A controlled range needs its own change handler.
  useDateRangePicker({ value: null });
  // @ts-expect-error Controlled and default ranges are mutually exclusive.
  useDateRangePicker({ value: dates, defaultValue: null, onValueChange() {} });
  // @ts-expect-error Visibility is controlled independently.
  useDateRangePicker({ open: true });
  // @ts-expect-error Only the picker owns the disabled state.
  const trigger: DateRangePickerTriggerProps = { picker, label: 'Visit', disabled: true };
  return { unnamed, trigger };
}

export function useDateTimePickerTypesOnly() {
  const appointment = '2028-02-29T09:15';
  const picker = useDateTimePicker({
    value: appointment,
    onValueChange: (next) => next.slice(0, 10),
    isTimeDisabled: (time, day) => day.endsWith('-29') && time.startsWith('08:'),
    minTime: '08:00',
    step: 900,
  });
  // @ts-expect-error The trigger and dialog need an accessible name.
  const unnamed: DateTimePickerProps = { defaultValue: appointment };
  // @ts-expect-error A controlled empty value still needs a change handler.
  useDateTimePicker({ value: '' });
  // @ts-expect-error A single owner controls the entire local date and time.
  useDateTimePicker({ value: appointment, defaultValue: '', onValueChange() {} });
  // @ts-expect-error A timestamp with a timezone is not the local date and time string.
  useDateTimePicker({ defaultValue: new Date() });
  // @ts-expect-error Opening and closing have their own change handler.
  useDateTimePicker({ open: true });
  // @ts-expect-error The trigger reads disabled from the picker.
  const trigger: DateTimePickerTriggerProps = { picker, label: 'Visit', disabled: true };
  return { unnamed, trigger };
}

export function useDateTimeRangePickerTypesOnly() {
  const shift: DateTimeRange = ['2028-02-29T23:30', '2028-03-01T02:00'];
  const picker = useDateTimeRangePicker({
    value: null,
    onValueChange: (next) => next?.join('/'),
    isTimeDisabled: (time, day) => day.endsWith('-01') && time.startsWith('08:'),
    step: 900,
  });
  picker.selectRange(shift);
  // @ts-expect-error The trigger and dialog both need a name.
  const unnamed: DateTimeRangePickerProps = { defaultValue: shift };
  // @ts-expect-error A single endpoint belongs to a draft.
  useDateTimeRangePicker({ defaultValue: ['2028-03-01T08:30'] });
  // @ts-expect-error A controlled range needs its own change handler.
  useDateTimeRangePicker({ value: null });
  // @ts-expect-error The range has a single owner.
  useDateTimeRangePicker({ value: shift, defaultValue: null, onValueChange() {} });
  // @ts-expect-error Visibility has its own change handler.
  useDateTimeRangePicker({ open: true });
  // @ts-expect-error Edits target one of two endpoints.
  picker.setActive('middle');
  // @ts-expect-error Only the picker owns the disabled state.
  const trigger: DateTimeRangePickerTriggerProps = { picker, label: 'Shift', disabled: true };
  return { unnamed, trigger };
}

export function useTransferTypesOnly() {
  const items = [{ value: 'a', label: 'Alex', team: 'Design' }] as const;
  const transfer = useTransfer({
    items,
    value: ['a'],
    onValueChange: (keys) => keys.join(','),
    filter: (item, query) => item.team.includes(query),
  });
  const list: TransferListProps = { transfer, side: 'source' };
  // @ts-expect-error The full control needs an accessible name.
  const unnamed: TransferProps = { items };
  // @ts-expect-error Controlled membership requires a change handler.
  useTransfer({ items, value: [] });
  // @ts-expect-error A target cannot have two initial owners.
  useTransfer({ items, value: [], defaultValue: [], onValueChange() {} });
  // @ts-expect-error Single keys are not a target list.
  useTransfer({ items, defaultValue: 'a' });
  // @ts-expect-error Availability is derived from the origin list.
  const invalid: TransferButtonProps = { transfer, to: 'target', disabled: false };
  return { list, unnamed, invalid };
}

export function useCascaderTypesOnly() {
  const items = [{ value: 'a', label: 'A', children: [{ value: 'b', label: 'B' }] }];
  const picker = useCascader({ items, value: null, onValueChange: (path) => path.join('/') });
  useCascader({
    items,
    multiple: true,
    value: [['a', 'b']],
    onValueChange: (paths) => paths.map((path) => path.join('/')),
  });
  // @ts-expect-error Every cascader needs an accessible name.
  const unnamed: CascaderProps = { items };
  // @ts-expect-error Single selection requires the complete path.
  useCascader({ items, defaultValue: 'b' });
  // @ts-expect-error Multiple selection requires an array of paths.
  useCascader({ items, multiple: true, defaultValue: ['a', 'b'] });
  // @ts-expect-error A controlled choice needs a change handler.
  useCascader({ items, value: ['a', 'b'] });
  // @ts-expect-error A selection has exactly one owner.
  useCascader({ items, value: null, defaultValue: ['a', 'b'], onValueChange() {} });
  // @ts-expect-error A controlled popup needs a change handler.
  useCascader({ items, open: true });
  // @ts-expect-error Visibility is managed by the picker.
  const panel: CascaderContentProps = { picker, label: 'Files', hidden: true };
  return { unnamed, panel };
}

export function useTreeTypesOnly() {
  const items = [
    { value: 'branch', label: 'Branch', children: [{ value: 'leaf', label: 'Leaf' }] },
  ];
  const tree = useTree({ items, value: null, onValueChange: (key) => key.toUpperCase() });
  useTree({ items, multiple: true, value: ['leaf'], onValueChange: (keys) => keys.join(',') });
  // @ts-expect-error The tree needs an accessible name.
  const unnamed: TreeProps = { items };
  // @ts-expect-error Single selection uses a key or null.
  useTree({ items, defaultValue: ['leaf'] });
  // @ts-expect-error Multiple selection uses an array.
  useTree({ items, multiple: true, defaultValue: 'leaf' });
  // @ts-expect-error A controlled selection needs a change handler.
  useTree({ items, value: 'leaf' });
  // @ts-expect-error Selection can have only one owner.
  useTree({ items, value: null, defaultValue: 'leaf', onValueChange() {} });
  // @ts-expect-error Controlled expansion needs a change handler.
  useTree({ items, expanded: [] });
  // @ts-expect-error Expansion can have only one owner.
  useTree({ items, expanded: [], defaultExpanded: [], onExpandedChange() {} });
  // @ts-expect-error Focus is coordinated by the tree.
  const item: TreeItemProps = { tree, value: 'leaf', tabIndex: 0 };
  return { unnamed, item };
}

export function useTreeSelectTypesOnly() {
  const items = [{ value: 'folder', label: 'Folder' }];
  const picker = useTreeSelect({ items, value: null, onValueChange: (key) => key.toUpperCase() });
  useTreeSelect({ items, multiple: true, value: [], onValueChange: (keys) => keys.join(',') });
  // @ts-expect-error The trigger, popup and tree need a name.
  const unnamed: TreeSelectProps = { items };
  // @ts-expect-error A single key cannot initialize a multiple selection.
  useTreeSelect({ items, multiple: true, defaultValue: 'folder' });
  // @ts-expect-error A controlled selection requires a change handler.
  useTreeSelect({ items, value: null });
  // @ts-expect-error Controlled visibility requires its own change handler.
  useTreeSelect({ items, open: true });
  // @ts-expect-error Visibility cannot have two owners.
  useTreeSelect({ items, open: true, defaultOpen: true, onOpenChange() {} });
  // @ts-expect-error Expanded branches cannot have two owners.
  useTreeSelect({ items, expanded: [], defaultExpanded: [], onExpandedChange() {} });
  // @ts-expect-error The popup owns its visibility.
  const panel: TreeSelectContentProps = { picker, label: 'Files', hidden: true };
  return { unnamed, panel };
}

export function useTableTypesOnly() {
  const rows = [{ id: 1 }];
  const options = {
    rows,
    columns: [{ id: 'id', header: 'ID', cell: (row: { id: number }) => row.id }],
  };
  const table = useTable(options);
  // @ts-expect-error Controlled sorting requires a handler.
  useTable({ ...options, sort: null });
  // @ts-expect-error The two modes cannot be mixed.
  useTable({ ...options, sort: null, defaultSort: null, onSortChange() {} });
  // @ts-expect-error The table needs an accessible name.
  const unnamed: TableProps<{ id: number }> = { ...options, getRowKey: (row) => row.id };
  // @ts-expect-error Stable row keys are required.
  const noKey: TableProps<{ id: number }> = { ...options, 'aria-label': 'IDs' };
  const button: TableSortButtonProps<{ id: number }> = {
    table,
    column: 'id',
    children: 'ID',
    // @ts-expect-error The table owns button availability.
    disabled: false,
  };
  // @ts-expect-error The row type is preserved.
  table.rows[0]?.unknown;
  return { unnamed, noKey, button };
}

export function useRowSelectionTypesOnly() {
  const rows = [{ id: 'a', locked: true }];
  const options = { rows, getRowKey: (row: { id: string }) => row.id };
  const selection = useRowSelection({ ...options, isRowDisabled: (row) => row.locked });
  const item: CheckboxGroupItemProps = { group: selection.page, value: 'a' };
  useRowSelection({
    ...options,
    value: ['a'],
    onValueChange(next) {
      next.includes('a');
    },
  });
  // @ts-expect-error Controlled rows require a change callback.
  useRowSelection({ ...options, value: [] });
  // @ts-expect-error Controlled and initial values are exclusive.
  useRowSelection({ ...options, value: ['a'], defaultValue: [], onValueChange() {} });
  // @ts-expect-error Each row requires a stable key.
  useRowSelection({ rows });
  // @ts-expect-error Group options use string keys.
  useRowSelection({ rows, getRowKey: () => 1 });
  // @ts-expect-error A row action requires a key, not a row.
  selection.page.toggle(rows[0]);
  return item;
}

export function useMultiSelectTypesOnly() {
  const items = [{ value: 'a', label: 'A', alias: 'alpha' }];
  const multiSelect = useMultiSelect({
    items,
    filter: (item, query) => item.alias.includes(query),
  });
  // @ts-expect-error Controlled selection requires a handler.
  useMultiSelect({ items, value: ['a'] });
  // @ts-expect-error Controlled visibility requires a handler.
  useMultiSelect({ items, open: true });
  // @ts-expect-error Only one source of truth for selection.
  useMultiSelect({ items, value: ['a'], defaultValue: [], onValueChange() {} });
  // @ts-expect-error Selection is an array.
  useMultiSelect({ items, defaultValue: 'a' });
  // @ts-expect-error The trigger and dialog require an accessible name.
  const unnamed: MultiSelectProps = { items };
  // @ts-expect-error Trigger cannot override selection.
  const trigger: MultiSelectTriggerProps = { multiSelect, 'aria-label': 'Tags', value: 'a' };
  return { unnamed, trigger };
}

export function useTagsInputTypesOnly() {
  const tags = useTagsInput({ defaultValue: ['A'] });
  tags.add('B');
  tags.commit();
  // @ts-expect-error Controlled tags need a change handler.
  useTagsInput({ value: [] });
  // @ts-expect-error Controlled and default tags are mutually exclusive.
  useTagsInput({ value: ['A'], defaultValue: [], onValueChange() {} });
  // @ts-expect-error Tags are strings.
  tags.add(12);
  // @ts-expect-error The editor needs an accessible name.
  const unnamed: TagsInputProps = { name: 'tag' };
  // @ts-expect-error The draft is managed by the hook.
  const field: TagsInputFieldProps = { tags, 'aria-label': 'Tags', value: 'A' };
  // @ts-expect-error The field must remain a text input.
  const wrongType: TagsInputProps = { 'aria-label': 'Tags', type: 'number' };
  return { unnamed, field, wrongType };
}

export function usePasswordInputTypesOnly() {
  const password = usePasswordInput({ value: '', onValueChange() {} });
  // @ts-expect-error A controlled password requires a callback.
  usePasswordInput({ value: '' });
  // @ts-expect-error Only one source of truth is allowed.
  usePasswordInput({ value: '', defaultValue: 'example', onValueChange() {} });
  // @ts-expect-error PasswordInput owns the native input type.
  const input: PasswordInputProps = { type: 'text' };
  // @ts-expect-error The visibility button must never submit a form.
  const button: PasswordInputToggleProps = { password, type: 'submit' };
  return { password, input, button };
}

export function useOtpInputTypesOnly() {
  const otp = useOtpInput({ value: '01', length: 4, onValueChange() {} });
  // @ts-expect-error Controlled codes need a callback.
  useOtpInput({ value: '' });
  // @ts-expect-error A code cannot have two sources of truth.
  useOtpInput({ value: '', defaultValue: '0', onValueChange() {} });
  // @ts-expect-error Leading zeros require a string.
  otp.setValue(1234);
  // @ts-expect-error The component owns the text input type.
  const type: OtpInputProps = { type: 'number' };
  // @ts-expect-error The length determines both the limit and the validation pattern.
  const limit: OtpInputProps = { maxLength: 4 };
  return { otp, type, limit };
}

export function useDateInputTypesOnly() {
  const date = useDateInput({ value: '', step: 'any', onValueChange() {} });
  // @ts-expect-error An empty string is controlled and needs a callback.
  useDateInput({ value: '' });
  // @ts-expect-error The initial value and controlled value are exclusive.
  useDateInput({ value: '', defaultValue: '2028-02-29', onValueChange() {} });
  // @ts-expect-error Calendar dates have no time or timezone.
  date.setValue(new Date());
  // @ts-expect-error Bounds are calendar date strings.
  const bound: DateInputProps = { min: 0 };
  // @ts-expect-error DateInput owns the native type.
  const type: DateInputProps = { type: 'datetime-local' };
  return { date, bound, type };
}

export function calendarAndFeedbackTypesOnly() {
  // @ts-expect-error A controlled calendar must specify who accepts date changes.
  const calendar: CalendarProps = { value: '' };
  // @ts-expect-error A picker needs a name for the trigger and the dialog.
  const unlabeled: DatePickerProps = {};
  // @ts-expect-error Visibility and date are controlled independently.
  const open: DatePickerProps = { label: 'Visit', open: false, onValueChange() {} };
  // @ts-expect-error A controlled date cannot also specify an initial value.
  const value: DatePickerProps = {
    label: 'Visit',
    value: '',
    defaultValue: '',
    onValueChange() {},
  };
  // @ts-expect-error Name the progress indicator, including when indeterminate.
  const progress: ProgressProps = {};
  // @ts-expect-error A spinner requires an accessible name.
  const spinner: SpinnerProps = {};
  return { calendar, unlabeled, open, value, progress, spinner };
}
