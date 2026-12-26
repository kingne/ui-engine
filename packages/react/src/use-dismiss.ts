'use client';

import { type RefObject, useLayoutEffect, useRef } from 'react';

/** A nonmodal panel and its trigger can be in different DOM subtrees. */
export function useDismiss(
  trigger: HTMLElement | null,
  element: RefObject<HTMLElement | null>,
  onClose: () => void,
) {
  // Keep the current controlled callback without rebinding listeners during a press.
  const close = useRef(onClose);
  useLayoutEffect(() => {
    close.current = onClose;
  }, [onClose]);

  // Remove the old focus listener before a replacement Portal focuses its new panel.
  useLayoutEffect(() => {
    const panel = element.current;
    if (!panel || !trigger) return;
    const doc = panel.ownerDocument;
    const inside = (event: Event) => {
      const path = event.composedPath();
      return path.includes(panel) || path.includes(trigger);
    };
    // A pointer press can also move focus. Send only one close request.
    let pressing = false;
    const pointerDown = (event: PointerEvent) => {
      pressing = true;
      if (!inside(event)) close.current();
    };
    const pointerEnd = () => {
      pressing = false;
    };
    const focusIn = (event: FocusEvent) => {
      if (!pressing && !inside(event)) close.current();
    };
    const keyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || !inside(event)) return;
      event.preventDefault();
      close.current();
    };
    doc.addEventListener('pointerdown', pointerDown, true);
    doc.addEventListener('pointerup', pointerEnd, true);
    doc.addEventListener('pointercancel', pointerEnd, true);
    doc.addEventListener('focusin', focusIn, true);
    doc.addEventListener('keydown', keyDown);
    return () => {
      doc.removeEventListener('pointerdown', pointerDown, true);
      doc.removeEventListener('pointerup', pointerEnd, true);
      doc.removeEventListener('pointercancel', pointerEnd, true);
      doc.removeEventListener('focusin', focusIn, true);
      doc.removeEventListener('keydown', keyDown);
    };
  }, [trigger, element]);
}
