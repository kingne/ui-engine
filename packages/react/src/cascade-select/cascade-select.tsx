'use client';

import { type ComponentPropsWithRef, useImperativeHandle, useRef } from 'react';
import {
  CascaderContent,
  type CascaderContentProps,
  type CascaderPath,
  CascaderTrigger,
  type UseCascaderReturn,
  useCascader,
} from '../cascader';
import { pathKey } from '../cascader/cascader-data';
import { Portal, type PortalProps } from '../portal';
import { TreePickerList } from '../tree-select/tree-select-content';
import { useFieldsetReset } from '../use-fieldset-reset';
import {
  type CascadeSelectItem,
  type UseCascadeSelectOptions,
  type UseCascadeSelectReturn,
  useCascadeSelect,
} from './use-cascade-select';

type GroupProps = Omit<
  ComponentPropsWithRef<'fieldset'>,
  'disabled' | 'form' | 'name' | 'defaultValue'
> &
  ({ 'aria-label': string } | { 'aria-labelledby': string });

export type CascadeSelectRootProps = GroupProps & {
  cascade: Pick<UseCascadeSelectReturn, 'disabled' | 'form' | 'reset'>;
};

export function CascadeSelectRoot({ cascade, ref, ...props }: CascadeSelectRootProps) {
  const element = useRef<HTMLFieldSetElement>(null);
  useImperativeHandle<HTMLFieldSetElement | null, HTMLFieldSetElement | null>(
    ref,
    () => element.current,
    [],
  );
  useFieldsetReset(element, cascade.reset);
  return <fieldset {...props} ref={element} form={cascade.form} disabled={cascade.disabled} />;
}

type MultiOptions = {
  multiple: true;
  items: readonly CascadeSelectItem[];
  disabled?: boolean;
  name?: string;
  form?: string;
} & (
  | {
      value: readonly CascaderPath[];
      defaultValue?: never;
      onValueChange: (paths: string[][]) => void;
    }
  | {
      value?: never;
      defaultValue?: readonly CascaderPath[];
      onValueChange?: (paths: string[][]) => void;
    }
);

export type CascadeSelectProps = GroupProps & {
  children?: never;
  mode?: 'tree' | 'menu';
  placeholder?: string;
  clearable?: boolean;
  clearLabel?: string;
  clearClassName?: string;
  triggerClassName?: string;
  container?: PortalProps['container'];
  contentProps?: Omit<CascaderContentProps, 'picker' | 'label'>;
} & (MultiOptions | (UseCascadeSelectOptions & { multiple?: false }));

export function CascadeSelect(props: CascadeSelectProps) {
  return props.multiple ? <Multiple {...props} /> : <Single {...props} />;
}

function Single(props: CascadeSelectProps & { multiple?: false }) {
  const cascade = useCascadeSelect(props);
  const picker = useCascader({
    items: props.items,
    disabled: cascade.disabled || !props.items.length,
    value: cascade.complete ? cascade.value : null,
    onValueChange: cascade.selectPath,
  });
  return <PickerView options={props} picker={picker} clear={cascade.clear} reset={cascade.reset} />;
}

function Multiple(props: CascadeSelectProps & { multiple: true }) {
  const picker = useCascader({ ...props, disabled: props.disabled || !props.items.length });
  if (!picker.multiple) throw new Error('Expected a multiple selection');
  return <PickerView options={props} picker={picker} clear={picker.clear} reset={picker.reset} />;
}

function PickerView({
  options,
  picker,
  clear,
  reset,
}: {
  options: CascadeSelectProps;
  picker: UseCascaderReturn;
  clear: () => void;
  reset: () => void;
}) {
  const {
    items,
    disabled = false,
    value,
    defaultValue,
    onValueChange,
    form,
    name,
    multiple,
    mode = 'menu',
    placeholder = '请选择',
    clearable = true,
    clearLabel = '清空选择',
    clearClassName,
    triggerClassName,
    container,
    contentProps,
    ...root
  } = options;
  const label = root['aria-label'] ?? placeholder;
  const { columnClassName, ...panel } = contentProps ?? {};
  const canClear = clearable && !disabled && picker.selected.length > 0;
  // Preserve path boundaries even for uneven branches and repeated leaf values.
  const fields = !name
    ? []
    : picker.multiple
      ? picker.value.map(pathKey).filter((key) => !picker.getEntry(key).disabled)
      : (picker.value ?? []);

  return (
    <CascadeSelectRoot {...root} cascade={{ disabled, form, reset }}>
      <div data-cascade-control="">
        <CascaderTrigger
          label={label}
          aria-labelledby={root['aria-labelledby']}
          picker={picker}
          placeholder={placeholder}
          form={form}
          className={triggerClassName}
          data-clearable={canClear ? '' : undefined}
        >
          {picker.multiple && picker.value.length > 1 ? (
            <span title={picker.summary}>已选 {picker.value.length} 项</span>
          ) : undefined}
        </CascaderTrigger>
        {canClear && (
          <button
            type="button"
            aria-label={clearLabel}
            className={clearClassName}
            onClick={(event) => {
              if (event.defaultPrevented) return;
              picker.popover.close();
              picker.popover.trigger?.focus({ preventScroll: true });
              clear();
            }}
          >
            <span aria-hidden="true">×</span>
          </button>
        )}
      </div>
      {name &&
        fields.map((key, index) => (
          <input
            key={JSON.stringify([index, key])}
            type="hidden"
            name={name}
            form={form}
            value={key}
            disabled={disabled}
          />
        ))}
      <Portal container={container}>
        {mode === 'tree' ? (
          <TreePickerList
            browseBranches
            searchPlaceholder="搜索路径"
            {...panel}
            label={label}
            picker={picker}
          />
        ) : (
          <CascaderContent
            {...panel}
            columnClassName={columnClassName}
            label={label}
            picker={picker}
          />
        )}
      </Portal>
    </CascadeSelectRoot>
  );
}
