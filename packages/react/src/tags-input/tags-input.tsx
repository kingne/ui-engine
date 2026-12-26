'use client';

import { type TagsInputAttributes, TagsInputField } from './tags-input-field';
import { TagsInputItem } from './tags-input-item';
import { type UseTagsInputOptions, useTagsInput } from './use-tags-input';

export type TagsInputProps = UseTagsInputOptions &
  TagsInputAttributes & {
    inputClassName?: string;
    itemClassName?: string;
    'data-ui-motion'?: string;
  };

export function TagsInput(props: TagsInputProps) {
  const tags = useTagsInput(props);
  const {
    value,
    defaultValue,
    onValueChange,
    disabled,
    readOnly,
    className,
    itemClassName,
    inputClassName,
    'data-ui-motion': motion,
    ...field
  } = props;
  return (
    <div
      className={className}
      data-ui-motion={motion}
      data-disabled={disabled ? '' : undefined}
      data-readonly={readOnly ? '' : undefined}
    >
      {tags.value.map((tag) => (
        <TagsInputItem key={tag} tags={tags} value={tag} className={itemClassName} />
      ))}
      <TagsInputField {...field} tags={tags} className={inputClassName} />
    </div>
  );
}
