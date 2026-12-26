/** Play one native animation. The caller owns the final styles and cancellation. */
export function animateElement(
  element: Element | null,
  frames: Keyframe[] | PropertyIndexedKeyframes,
  options: KeyframeAnimationOptions | number,
): Animation | null {
  if (!element?.ownerDocument.defaultView || typeof element.animate !== 'function') return null;
  const reduced = element.ownerDocument.defaultView.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  );
  if (reduced?.matches) return null;

  const animation = element.animate(frames, options);
  if (reduced) {
    const cancel = () => animation.cancel();
    const cleanup = () => reduced.removeEventListener('change', cancel);
    reduced.addEventListener('change', cancel, { once: true });
    animation.addEventListener('finish', cleanup, { once: true });
    animation.addEventListener('cancel', cleanup, { once: true });
    animation.addEventListener('remove', cleanup, { once: true });
  }
  return animation;
}
