export interface PositionOptions {
  side?: 'top' | 'bottom';
  align?: 'start' | 'center' | 'end';
  offset?: number;
}

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PositionInput extends PositionOptions {
  trigger: Rect;
  panel: { width: number; height: number };
  boundary: Rect;
  padding?: number;
  rtl?: boolean;
}

/** All rectangles use the same coordinate system. Keep the requested side on a tie. */
export function computePosition({
  trigger,
  panel,
  boundary,
  side = 'bottom',
  align = 'center',
  offset = 8,
  padding = 8,
  rtl = false,
}: PositionInput) {
  const left = boundary.x + padding;
  const top = boundary.y + padding;
  const right = boundary.x + boundary.width - padding;
  const bottom = boundary.y + boundary.height - padding;

  const above = trigger.y - offset;
  const below = trigger.y + trigger.height + offset;
  const space = { top: above - top, bottom: bottom - below };
  const opposite = side === 'top' ? 'bottom' : 'top';
  const flip = space[side] < panel.height && space[opposite] > space[side];
  const placedSide = flip ? opposite : side;

  const y = placedSide === 'top' ? above - panel.height : below;
  const alignLeft = rtl ? align === 'end' : align === 'start';
  const x =
    align === 'center'
      ? trigger.x + (trigger.width - panel.width) / 2
      : alignLeft
        ? trigger.x
        : trigger.x + trigger.width - panel.width;
  return {
    side: placedSide,
    x: Math.max(left, Math.min(x, right - panel.width)),
    y: Math.max(top, Math.min(y, bottom - panel.height)),
  };
}
