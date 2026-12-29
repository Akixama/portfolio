"use client";

import { useRef } from "react";
import { flushSync } from "react-dom";
import { regroundForTheme } from "@/lib/ground";

/**
 * The moon. Click it and the dark spreads out from it; click again and it goes back in.
 * The choice is kept, and a small script in the layout applies it before the first paint.
 */
export function ThemeSwitch() {
  const ref = useRef<HTMLButtonElement>(null);

  const flip = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme !== "dark";
    const apply = () => {
      if (dark) root.dataset.theme = "dark";
      else delete root.dataset.theme;
      regroundForTheme();
      try {
        localStorage.setItem("theme", dark ? "dark" : "light");
      } catch {
        // Storage can be blocked; the switch still works for this visit.
      }
    };

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || !document.startViewTransition) return apply();

    const r = ref.current!.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    root.classList.add("theming");
    const vt = document.startViewTransition(() => flushSync(apply));
    vt.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
          {
            duration: 650,
            easing: "cubic-bezier(0.65, 0, 0.35, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        ),
      )
      .catch(() => {});
    vt.finished.finally(() => root.classList.remove("theming"));
  };

  return (
    <button ref={ref} type="button" className="moon" onClick={flip} aria-label="Switch between light and dark">
      <svg width="22" height="22" viewBox="0 0 18 18" aria-hidden="true">
        <mask id="aki-crescent">
          <rect width="18" height="18" fill="black" />
          <circle cx="9" cy="9" r="8" fill="white" />
          <circle className="moon-bite" cx="13.2" cy="6.4" r="6.4" fill="black" />
        </mask>
        <rect width="18" height="18" fill="currentColor" mask="url(#aki-crescent)" />
      </svg>
    </button>
  );
}
