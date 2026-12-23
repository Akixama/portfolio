"use client";

import { useEffect } from "react";

/**
 * Anything with data-reveal rises in once, when it first reaches the viewport. This lives in
 * the layout, which outlives every page, so it also watches for elements added later: cards
 * on a page reached by clicking a link, or ones a filter brings back.
 */
export function Reveal() {
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const n = e.target as HTMLElement;
          const i = Number(n.dataset.revealIndex ?? 0);
          window.setTimeout(() => n.classList.add("shown"), Math.min(i, 6) * 55);
          io.unobserve(n);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const watch = () =>
      document.querySelectorAll<HTMLElement>("[data-reveal]:not(.shown)").forEach((n) => {
        if (still) n.classList.add("shown");
        else io.observe(n); // observing the same element twice is a no-op
      });

    watch();
    const mo = new MutationObserver(watch);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, []);

  return null;
}
