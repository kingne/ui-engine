'use client';

import type { ComponentPropsWithRef } from 'react';
import { TransferButton } from './transfer-button';
import { TransferList } from './transfer-list';
import { type TransferItem, type UseTransferOptions, useTransfer } from './use-transfer';

export type TransferProps<Item extends TransferItem = TransferItem> = UseTransferOptions<Item> &
  Omit<ComponentPropsWithRef<'fieldset'>, 'children' | 'role' | 'defaultValue' | 'name' | 'form'> &
  ({ 'aria-label': string } | { 'aria-labelledby': string }) & {
    sourceTitle?: string;
    targetTitle?: string;
    searchPlaceholder?: string;
    emptyText?: string;
    listClassName?: string;
    searchClassName?: string;
    checkboxClassName?: string;
    actionsClassName?: string;
    buttonClassName?: string;
    'data-ui-motion'?: string | undefined;
  };

export function Transfer<Item extends TransferItem>(props: TransferProps<Item>) {
  const transfer = useTransfer(props);
  const {
    items,
    value,
    defaultValue,
    onValueChange,
    disabled,
    filter,
    sourceTitle = '可选项',
    targetTitle = '已选项',
    searchPlaceholder = '搜索',
    emptyText = '暂无选项',
    listClassName,
    searchClassName = '',
    checkboxClassName = '',
    actionsClassName,
    buttonClassName,
    'data-ui-motion': motion,
    ...root
  } = props;
  const list = {
    transfer,
    className: listClassName,
    searchClassName,
    checkboxClassName,
    searchPlaceholder,
    emptyText,
    'data-ui-motion': motion,
  };
  return (
    <fieldset {...root} disabled={disabled}>
      <TransferList {...list} side="source" legend={sourceTitle} />
      <div className={actionsClassName}>
        <TransferButton
          transfer={transfer}
          to="target"
          className={buttonClassName}
          data-ui-motion={motion}
        />
        <TransferButton
          transfer={transfer}
          to="source"
          className={buttonClassName}
          data-ui-motion={motion}
        />
      </div>
      <TransferList {...list} side="target" legend={targetTitle} />
    </fieldset>
  );
}
