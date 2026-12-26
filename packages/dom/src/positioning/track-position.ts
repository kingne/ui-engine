import { computePosition, type PositionOptions } from './compute-position';
import { observeMove } from './observe-move';

/** Position a fixed panel in the trigger's viewport. Both elements must share a document. */
export function trackPosition(
  trigger: HTMLElement,
  panel: HTMLElement,
  { side = 'bottom', align = 'center', offset = 8 }: PositionOptions = {},
) {
  const view = trigger.ownerDocument.defaultView;
  if (!view || trigger.ownerDocument !== panel.ownerDocument) return;

  const update = (anchor: DOMRectReadOnly) => {
    const position = computePosition({
      trigger: anchor,
      panel: panel.getBoundingClientRect(),
      boundary: { x: 0, y: 0, width: view.innerWidth, height: view.innerHeight },
      side,
      align,
      offset,
      rtl: align !== 'center' && view.getComputedStyle(trigger).direction === 'rtl',
    });
    const left = `${position.x}px`;
    const top = `${position.y}px`;
    if (panel.dataset.side !== position.side) panel.dataset.side = position.side;
    if (panel.style.left !== left) panel.style.left = left;
    if (panel.style.top !== top) panel.style.top = top;
  };

  // The observation margins depend on both the trigger size and the viewport.
  let watched: DOMRectReadOnly | undefined;
  let stopMove: (() => void) | undefined;
  const measure = () => {
    const anchor = trigger.getBoundingClientRect();
    if (!watched || watched.width !== anchor.width || watched.height !== anchor.height) {
      stopMove?.();
      stopMove = observeMove(trigger, update, anchor);
      watched = anchor;
    }
    update(anchor);
  };
  const refresh = () => {
    watched = undefined;
    measure();
  };

  measure();
  const resize = view.ResizeObserver && new view.ResizeObserver(measure);
  resize?.observe(trigger, { box: 'border-box' });
  resize?.observe(panel, { box: 'border-box' });
  view.addEventListener('resize', refresh);
  // Element scroll events do not bubble. Capture scrolls of nested containers too.
  view.addEventListener('scroll', measure, true);
  return () => {
    stopMove?.();
    resize?.disconnect();
    view.removeEventListener('resize', refresh);
    view.removeEventListener('scroll', measure, true);
  };
}
