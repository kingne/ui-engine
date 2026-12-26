import { animateElement } from './animate-element';

export function bindIndicatorMotion(
  element: HTMLElement | null,
  orientation: 'horizontal' | 'vertical',
) {
  if (!element) return;
  const view = element.ownerDocument.defaultView;
  if (!view || typeof element.animate !== 'function') return;
  const vertical = orientation === 'vertical';
  const dimension = vertical ? 'height' : 'width';

  const target = () => {
    if (element.hidden) return;
    const offset = element.style.getPropertyValue('--tabs-indicator-offset');
    const size = element.style.getPropertyValue('--tabs-indicator-size');
    if (!offset || !size) return;
    return { translate: vertical ? `0px ${offset}` : `${offset} 0px`, [dimension]: size };
  };

  let previous = target();
  let animation: Animation | null = null;

  // Read both variables together after the indicator commits selection or resize.
  const observer = new view.MutationObserver(() => {
    const next = target();
    if (previous?.translate === next?.translate && previous?.[dimension] === next?.[dimension])
      return;
    let from = previous;
    previous = next;
    if (next && animation?.playState === 'running') {
      // Snapshot the interrupted frame before cancel() reveals the new target.
      const style = view.getComputedStyle(element);
      from = { translate: style.translate, [dimension]: style[dimension] };
    }
    animation?.cancel();
    animation =
      from && next
        ? animateElement(element, [from, next], {
            duration: 200,
            easing: 'cubic-bezier(0, 0, 0.2, 1)',
          })
        : null;
  });
  observer.observe(element, { attributes: true, attributeFilter: ['style', 'hidden'] });
  return () => {
    observer.disconnect();
    animation?.cancel();
  };
}
