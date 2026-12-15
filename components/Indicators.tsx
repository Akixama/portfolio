"use client";

import type { Status } from "@/lib/projects";
import { STATUS_LABEL } from "@/lib/projects";

/**
 * Status, drawn rather than dotted. A mark sits on a short line and what it does says what
 * the state is: live runs the line, beta runs a line that is still dashed ahead of it,
 * building spins. Three states, because there are only three worth claiming.
 */

export function Indicator({ status }: { status: Status }) {
  const c = status === "live" ? "var(--pos)" : "var(--text)";

  if (status === "building") {
    return (
      <span className="ind" role="img" aria-label={STATUS_LABEL[status]}>
        <svg width="14" height="10" viewBox="0 0 14 10" fill="none">
          <path className="ind-spin" d="M11 5a4 4 0 1 1-1.2-2.85" stroke={c} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  return (
    <span className="ind" role="img" aria-label={STATUS_LABEL[status]}>
      <svg width="14" height="10" viewBox="0 0 14 10" fill="none">
        <path
          d="M1 5h12"
          stroke="var(--line-strong)"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeDasharray={status === "beta" ? "3 2" : undefined}
        />
        <circle className="ind-run" cx="2" cy="5" r="1.9" fill={c} />
      </svg>
    </span>
  );
}

/** A still version, for a list where nothing is changing right now. */
export function Dash() {
  return (
    <span className="ind" aria-hidden="true">
      <svg width="14" height="10" viewBox="0 0 14 10" fill="none">
        <path d="M1 5h12" stroke="var(--line-strong)" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="11.5" cy="5" r="1.9" fill="var(--text-2)" />
      </svg>
    </span>
  );
}

export function StatusPill({ status, glass = false }: { status: Status; glass?: boolean }) {
  const tone = status === "live" ? "pill-pos" : "pill-accent";
  return (
    <span className={`pill ${glass ? "pill-glass" : tone}`}>
      <Indicator status={status} />
      {STATUS_LABEL[status]}
    </span>
  );
}

/** The header badge: when the last thing actually went out. */
export function ShipBadge({ label, moving }: { label: string; moving: boolean }) {
  return (
    <span className="chip mono">
      <span className="ind">
        <svg width="14" height="10" viewBox="0 0 14 10" fill="none" aria-hidden="true">
          <path d="M1 5h12" stroke="var(--line-strong)" strokeWidth="1.2" strokeLinecap="round" />
          <circle className={moving ? "ind-run" : undefined} cx={moving ? 2 : 11.5} cy="5" r="1.9" fill="var(--text)" />
        </svg>
      </span>
      {label}
    </span>
  );
}
