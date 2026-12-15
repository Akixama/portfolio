"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A number that counts up the first time it comes into view, then stops. Numbers that are
 * genuinely changing get a different treatment: these are totals, and a total that keeps
 * twitching reads as fake.
 */
export function CountUp({
  to,
  dp = 0,
  duration = 900,
  prefix = "",
}: {
  to: number;
  dp?: number;
  duration?: number;
  prefix?: string;
}) {
  const [v, setV] = useState(0);
  const el = useRef<HTMLSpanElement>(null);
  const ran = useRef(false);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setV(to);
      return;
    }

    const run = () => {
      if (ran.current) return;
      ran.current = true;
      const t0 = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - t0) / duration);
        const e = 1 - Math.pow(1 - t, 3);
        setV(to * e);
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [to, duration]);

  return (
    <span ref={el} className="num">
      {prefix}
      {v.toLocaleString("en-GB", { minimumFractionDigits: dp, maximumFractionDigits: dp })}
    </span>
  );
}
