'use client';

import { type ComponentPropsWithRef, type ReactNode, useId } from 'react';
import { RadioGroupItem, RadioGroupRoot } from '../radio-group';
import { type UseRatingOptions, type UseRatingReturn, useRating } from './use-rating';

export type RatingItemProps = Omit<ComponentPropsWithRef<'label'>, 'htmlFor'> & {
  rating: UseRatingReturn;
  score: number;
  label?: string | undefined;
  inputClassName?: string | undefined;
};
export function RatingItem({
  rating,
  score,
  label,
  inputClassName,
  children,
  ...props
}: RatingItemProps) {
  const id = useId();
  return (
    <label {...props} htmlFor={id} data-filled={rating.isFilled(score) ? '' : undefined}>
      <RadioGroupItem
        group={rating.group}
        value={String(score)}
        id={id}
        aria-label={label ?? `${score} 星`}
        className={inputClassName}
      />
      <span aria-hidden="true">{children ?? '★'}</span>
    </label>
  );
}

export type RatingProps = UseRatingOptions &
  Omit<
    ComponentPropsWithRef<'fieldset'>,
    'defaultValue' | 'children' | 'name' | 'form' | 'disabled'
  > & {
    legend: ReactNode;
    getLabel?: (score: number) => string;
    itemClassName?: string;
    inputClassName?: string;
    'data-ui-motion'?: string;
  };

export function Rating(props: RatingProps) {
  const {
    legend,
    getLabel,
    itemClassName,
    inputClassName,
    'data-ui-motion': motion,
    name,
    form,
    disabled,
    required,
    max,
    value,
    defaultValue,
    onValueChange,
    ...root
  } = props;
  const rating = useRating(props);
  return (
    <RadioGroupRoot {...root} group={rating.group} legend={legend}>
      {rating.scores.map((score) => (
        <RatingItem
          key={score}
          rating={rating}
          score={score}
          label={getLabel?.(score)}
          className={itemClassName}
          inputClassName={inputClassName}
          data-ui-motion={motion}
        />
      ))}
    </RadioGroupRoot>
  );
}
