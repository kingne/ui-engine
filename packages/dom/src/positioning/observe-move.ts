/** Fit the intersection root to the trigger so a layout shift changes the overlap. */
export function observeMove(
  trigger: HTMLElement,
  onMove: (rect: DOMRectReadOnly) => void,
  initial?: DOMRectReadOnly,
) {
  const view = trigger.ownerDocument.defaultView;
  if (!view?.IntersectionObserver) return;
  const root = trigger.ownerDocument.documentElement;
  let observer: IntersectionObserver | undefined;

  const watch = (rect: DOMRectReadOnly, ratio = 1) => {
    observer?.disconnect();
    const width = root.clientWidth || view.innerWidth;
    const height = root.clientHeight || view.innerHeight;
    // Round outwards so fractional edges don't clip a stationary trigger.
    const rootMargin = [rect.top, width - rect.right, height - rect.bottom, rect.left]
      .map((distance) => `${-Math.floor(distance)}px`)
      .join(' ');
    // An overflow ancestor may already clip the trigger. Watch both sides of that ratio.
    const threshold = ratio === 1 ? 1 : [ratio, Math.min(1, ratio + 0.000001), 1];
    const current = new view.IntersectionObserver(
      ([entry]) => {
        if (observer !== current || !entry) return;
        const next = trigger.getBoundingClientRect();
        if (next.x !== rect.x || next.y !== rect.y) {
          watch(next);
          onMove(next);
        } else if (entry.intersectionRatio !== ratio) {
          watch(next, entry.intersectionRatio);
        }
      },
      { rootMargin, threshold },
    );
    observer = current;
    current.observe(trigger);
  };

  watch(initial ?? trigger.getBoundingClientRect());
  return () => {
    observer?.disconnect();
    observer = undefined;
  };
}
