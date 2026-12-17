'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * A new screen of a test (start, results): shown from its top, with focus on its heading,
 * so that a phone doesn't stay scrolled down where the last button was pressed.
 */
export function Screen({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heading = box.current?.querySelector('h1');
    if (heading) {
      heading.tabIndex = -1;
      heading.classList.add('outline-none');
      heading.focus({ preventScroll: true });
    }
    window.scrollTo(0, 0);
  }, []);

  return <div ref={box}>{children}</div>;
}
