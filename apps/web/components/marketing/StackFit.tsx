'use client';

import { useEffect } from 'react';

// Sticky panels that are taller than the screen would hide their bottom edge. This lets each panel stick
// when its own bottom reaches the bottom of the screen instead, so all of its content can be read.
export default function StackFit({ selector = '.mk-panel' }: { selector?: string }) {
  useEffect(() => {
    const panels = Array.from(document.querySelectorAll<HTMLElement>(selector));
    if (!panels.length) return;
    const fit = () => {
      const vh = window.innerHeight;
      for (const p of panels) p.style.top = `${Math.min(0, Math.round(vh - p.offsetHeight))}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    panels.forEach((p) => ro.observe(p));
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', fit);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', fit);
      window.removeEventListener('orientationchange', fit);
    };
  }, [selector]);
  return null;
}
