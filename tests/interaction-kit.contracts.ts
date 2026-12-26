import {
  type CarouselProps,
  type ColorPickerProps,
  type ResizableHandleProps,
  type ToggleGroupProps,
  useCarousel,
  useColorPicker,
  useResizable,
  useToggleGroup,
} from '@kingne/ui-engine-react';

export function useInteractionContracts() {
  const items = [{ value: 'bold', label: 'Bold' }];
  const colors = useColorPicker({
    value: '#ffcc00',
    onValueChange: (color) => color.toLowerCase(),
  });
  const split = useResizable({ defaultValue: 40, min: 20, max: 75 });
  const carousel = useCarousel({ count: 3, index: 1, onIndexChange: (index) => index.toFixed() });
  const single = useToggleGroup({
    items,
    value: null,
    onValueChange: (value) => value?.toUpperCase(),
  });
  const multi = useToggleGroup({
    items,
    type: 'multiple',
    value: ['bold'] as const,
    onValueChange: (value: string[]) => value.join(','),
  });

  // @ts-expect-error A controlled carousel must handle requests.
  useCarousel({ count: 3, index: 0 });
  // @ts-expect-error Slides require a name for their region.
  const unnamed: CarouselProps = { slides: ['A'] };
  // @ts-expect-error The color input type is fixed.
  const input: ColorPickerProps = { type: 'text' };
  // @ts-expect-error An instance has only one owner.
  useColorPicker({ defaultValue: '#111111', value: '#444444', onValueChange() {} });
  // @ts-expect-error The handle derives its accessible value from the split.
  const handle: ResizableHandleProps = { resizable: split, label: 'List', 'aria-valuenow': 40 };
  // @ts-expect-error A controlled split must handle requests.
  useResizable({ value: 40 });
  // @ts-expect-error A group cannot mix single and multiple values.
  const invalid: ToggleGroupProps = {
    label: 'Style',
    items,
    type: 'multiple',
    defaultValue: 'bold',
  };
  // @ts-expect-error A single selection can be a string or null.
  useToggleGroup({ items, type: 'single', value: ['bold'], onValueChange() {} });
  return { colors, split, carousel, single, multi, unnamed, input, handle, invalid };
}
