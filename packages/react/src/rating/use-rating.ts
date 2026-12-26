'use client';

import { useRadioGroup } from '../radio-group';

export type UseRatingOptions = {
  max?: number;
  name?: string;
  form?: string;
  required?: boolean;
  disabled?: boolean;
} & (
  | { value: number | null; defaultValue?: never; onValueChange: (value: number) => void }
  | { value?: never; defaultValue?: number | null; onValueChange?: (value: number) => void }
);

export function useRating(options: UseRatingOptions = {}) {
  const { max = 5, value, defaultValue = null, onValueChange, ...rest } = options;
  if (!Number.isInteger(max) || max < 1 || max > 10)
    throw new RangeError('Rating max must be an integer from 1 to 10');
  const scores = Array.from({ length: max }, (_, i) => i + 1);
  const score = value === undefined ? defaultValue : value;
  if (score !== null && !scores.includes(score)) {
    throw new RangeError('Rating value must be an integer from 1 to max or null');
  }

  // RadioGroup owns selection, keyboard navigation and form reset. Only the
  // boundary between numeric scores and native radio values needs conversion.
  const attributes = {
    ...rest,
    items: scores.map((score) => ({ value: String(score) })),
    onValueChange: (next: string) => onValueChange?.(Number(next)),
  };
  const selected = score === null ? null : String(score);
  const group = useRadioGroup(
    value === undefined
      ? { ...attributes, defaultValue: selected }
      : { ...attributes, value: selected },
  );
  const current = group.value === null ? null : Number(group.value);
  return {
    value: current,
    scores,
    group,
    reset: group.reset,
    select: (score: number) => group.select(String(score)),
    isFilled: (score: number) => current !== null && score <= current,
  };
}
export type UseRatingReturn = ReturnType<typeof useRating>;
