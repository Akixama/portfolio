"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Push } from "@/lib/github";
import { ago } from "@/lib/format";
import { bySlug } from "@/lib/projects";

/**
 * A soft blur-in between pages. Keyed on the path, so every navigation replays it; nothing
 * loops, and reduced motion gets it instantly.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const path = usePathname();
  return (
    <div key={path} className="page-in">
      {children}
    </div>
  );
}

/**
 * One toast, once per visit, naming the most recent real push and when it happened. It is a
 * fact with its own timestamp on it, not an invented event, and it does not repeat.
 */
export function ShipToast({ pushes }: { pushes: Push[] }) {
  const [show, setShow] = useState(false);
  const [gone, setGone] = useState(false);
  const latest = pushes[0];

  useEffect(() => {
    if (!latest) return;
    if (sessionStorage.getItem("ship-toast") === latest.at) return;
    const a = window.setTimeout(() => setShow(true), 1800);
    const b = window.setTimeout(() => {
      setGone(true);
      sessionStorage.setItem("ship-toast", latest.at);
    }, 9000);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [latest]);

  if (!latest || !show || gone) return null;
  const project = latest.slug ? bySlug(latest.slug) : null;

  return (
    <div className="toasts">
      <div className="toast" role="status">
        <span className="ind" style={{ marginTop: 4 }}>
          <svg width="14" height="10" viewBox="0 0 14 10" fill="none" aria-hidden="true">
            <path d="M1 5h12" stroke="var(--line-strong)" strokeWidth="1.2" strokeLinecap="round" />
            <circle className="ind-run" cx="2" cy="5" r="1.9" fill="var(--accent)" />
          </svg>
        </span>
        <span style={{ minWidth: 0 }}>
          <strong className="toast-title">
            Last out: {project ? project.name : latest.repo}
          </strong>
          <span className="toast-body">
            {latest.message ? latest.message.slice(0, 62) : latest.sha || latest.repo} ·{" "}
            {ago(latest.at)}
          </span>
        </span>
        <button
          type="button"
          className="icon-btn"
          aria-label="Dismiss"
          onClick={() => {
            setGone(true);
            sessionStorage.setItem("ship-toast", latest.at);
          }}
        >
          ×
        </button>
      </div>
    </div>
  );
}

/**
 * A thin rail across the top that fills as you read. It is the only thing on the site that
 * reports your own position back to you, and it costs one scroll listener.
 */
export function ScrollRail() {
  const [p, setP] = useState(0);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setP(h > 0 ? Math.min(1, window.scrollY / h) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <div className="rail" style={{ transform: `scaleX(${p})` }} aria-hidden="true" />;
}

/**
 * Pulls gently toward the pointer, and springs back when it leaves.
 *
 * It only engages once the pointer is inside the element's own box plus a hair, and the pull
 * is capped at a few pixels. Both of those matter: a generous reach means two buttons sitting
 * side by side each lean toward a pointer between them and collide, which is exactly what the
 * first version did. With this margin only the button actually under the pointer can move, and
 * never further than the gap beside it.
 */
export function Magnetic({
  children,
  strength = 0.3,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [off, setOff] = useState<[number, number]>([0, 0]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover)").matches) return;

    const MARGIN = 10; // how far outside its own edge the pointer still counts
    const CAP = 8; // the most it will ever travel, in px

    let raf = 0;
    const move = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = el.getBoundingClientRect();

        const inside =
          e.clientX >= r.left - MARGIN &&
          e.clientX <= r.right + MARGIN &&
          e.clientY >= r.top - MARGIN &&
          e.clientY <= r.bottom + MARGIN;

        if (!inside) {
          setOff(([x, y]) => (x === 0 && y === 0 ? [x, y] : [0, 0]));
          return;
        }

        const dx = (e.clientX - (r.left + r.width / 2)) * strength;
        const dy = (e.clientY - (r.top + r.height / 2)) * strength;
        const clamp = (v: number) => Math.max(-CAP, Math.min(CAP, v));
        setOff([clamp(dx), clamp(dy)]);
      });
    };
    const leave = () => setOff([0, 0]);

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerleave", leave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [strength]);

  return (
    <span
      ref={ref}
      className={`mag${className ? ` ${className}` : ""}`}
      style={{ transform: `translate3d(${off[0]}px, ${off[1]}px, 0)` }}
    >
      {children}
    </span>
  );
}

/**
 * A headline that arrives a line at a time, each line rising out from behind the one above.
 * The lines are written out as separate strings rather than measured, so nothing reflows and
 * nothing is guessed at.
 */
export function Lines({ lines, className = "display" }: { lines: string[]; className?: string }) {
  return (
    <h1 className={className}>
      {lines.map((l, i) => (
        <span className="line" key={l}>
          <span className="line-in" style={{ animationDelay: `${120 + i * 110}ms` }}>
            {l}
          </span>
        </span>
      ))}
    </h1>
  );
}
