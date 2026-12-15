"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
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
 * fact with its own timestamp on it — not an invented event, and it does not repeat.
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
