'use client';

import { type ReactNode, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export interface PortalProps {
  children: ReactNode;
  /** Omit for document.body. Pass null while the target is unavailable. */
  container?: Element | DocumentFragment | null | undefined;
}

export function Portal({ children, container }: PortalProps) {
  const [mounted, setMounted] = useState(false);
  useLayoutEffect(() => {
    setMounted(true);
  }, []);

  // SSR and the first hydration render must produce the same empty subtree.
  if (!mounted) return null;
  const target = container === undefined ? document.body : container;
  return target ? createPortal(children, target) : null;
}
