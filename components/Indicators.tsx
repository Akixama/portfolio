"use client";

import type { Status } from "@/lib/projects";
import { STATUS_LABEL, STATUS_MOVES } from "@/lib/projects";

/**
 * Every status indicator on the site is the ship line in miniature: a short line with a mark
 * on it. What the mark does says what the state is.
 *
 *   live      a mark running the line, over and over, because something is out and being used
 *   beta      a mark running a line that is still dashed at the end
 *   building  a spinning arc: work in progress right now
 *   prototype a mark resting at the start of the line
 *   research  a line with no mark yet, a faint point where one will be
 *   archived  a hollow mark at the end, the line behind it
 *
 * Only the states that are really changing move. A prototype that has not been touched in
 * months draws still, because a pulse on it would be a lie.
 */

export function Indicator({ status }: { status: Status }) {
  const moves = STATUS_MOVES[status];
  const c = status === "archived" ? "var(--faint)" : status === "live" ? "var(--pos)" : "var(--accent)";

  if (status === "building") {
    return (
      <span className="ind" role="img" aria-label={STATUS_LABEL[status]}>
        <svg width="14" height="10" viewBox="0 0 14 10" fill="none">
          <path
            className="ind-spin"
            d="M11 5a4 4 0 1 1-1.2-2.85"
            stroke={c}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </span>
    );
  }

  if (status === "archived") {
    return (
      <span className="ind" role="img" aria-label={STATUS_LABEL[status]}>
        <svg width="14" height="10" viewBox="0 0 14 10" fill="none">
          <path d="M0.5 5h9" stroke="var(--line-strong)" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="11.5" cy="5" r="2" stroke={c} strokeWidth="1.2" />
        </svg>
      </span>
    );
  }

  if (status === "research") {
    return (
      <span className="ind" role="img" aria-label={STATUS_LABEL[status]}>
        <svg width="14" height="10" viewBox="0 0 14 10" fill="none">
          <path d="M1 5h12" stroke="var(--line-strong)" strokeWidth="1.2" strokeDasharray="1 2.5" strokeLinecap="round" />
          <circle className="ind-fill" cx="2" cy="5" r="1.6" fill={c} />
        </svg>
      </span>
    );
  }

  if (status === "prototype") {
    return (
      <span className="ind" role="img" aria-label={STATUS_LABEL[status]}>
        <svg width="14" height="10" viewBox="0 0 14 10" fill="none">
          <path d="M3 5h10" stroke="var(--line-strong)" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="2" cy="5" r="1.8" fill={c} />
        </svg>
      </span>
    );
  }

  // live and beta: a mark running the line. Beta's line is still dashed where it is heading.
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
        <circle className={moves ? "ind-run" : undefined} cx="2" cy="5" r="1.9" fill={c} />
      </svg>
    </span>
  );
}

/** The pill a status wears on a card, in a detail header, or in a filter. */
export function StatusPill({ status, glass = false }: { status: Status; glass?: boolean }) {
  const tone =
    status === "live" ? "pill-pos" : status === "archived" ? "" : "pill-accent";
  return (
    <span className={`pill ${glass ? "pill-glass" : tone}`}>
      <Indicator status={status} />
      {STATUS_LABEL[status]}
    </span>
  );
}

/** The one on the header: says when the last thing actually went out. Real, or it says so. */
export function ShipBadge({ label, moving }: { label: string; moving: boolean }) {
  return (
    <span className="chip mono">
      <span className="ind">
        <svg width="14" height="10" viewBox="0 0 14 10" fill="none">
          <path d="M1 5h12" stroke="var(--line-strong)" strokeWidth="1.2" strokeLinecap="round" />
          <circle className={moving ? "ind-run" : undefined} cx="2" cy="5" r="1.9" fill="var(--accent)" />
        </svg>
      </span>
      {label}
    </span>
  );
}
