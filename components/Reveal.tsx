"use client";

import { useEffect } from "react";

/**
 * Anything with data-reveal rises in once, when it first reaches the viewport. One observer
 * for the whole page rather than one per element.
 */
export function Reveal() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!nodes.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach((n) => n.classList.add("shown"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const n = e.target as HTMLElement;
            const i = Number(n.dataset.revealIndex ?? 0);
            window.setTimeout(() => n.classList.add("shown"), Math.min(i, 6) * 55);
            io.unobserve(n);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  return null;
}
