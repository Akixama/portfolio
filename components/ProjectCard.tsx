"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import type { Project } from "@/lib/projects";
import { monthLabel, ago } from "@/lib/format";
import { ProjectArt } from "./ProjectArt";
import { StatusPill } from "./Indicators";

/**
 * One card carries: its own mark, name, one line, status, where it runs, what it is built with,
 * when it shipped, when it was last pushed, and a way in.
 *
 * Two things follow the pointer: a spotlight across the whole card, and the artwork itself,
 * which drifts a few pixels against the cursor. The parallax is small on purpose. It should
 * read as the picture sitting behind glass, not as a card that wobbles.
 */
export function ProjectCard({
  p,
  index,
  lastPush,
  commits,
}: {
  p: Project;
  index: number;
  /** ISO of the last real push to this project's repo, when there is one. */
  lastPush?: string | null;
  /** Pushes seen in the live window. */
  commits?: number;
}) {
  const spot = (e: MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty("--sx", `${x}px`);
    el.style.setProperty("--sy", `${y}px`);
    // Normalised to -1..1 from the middle, for the artwork's drift.
    el.style.setProperty("--px", `${(x / r.width) * 2 - 1}`);
    el.style.setProperty("--py", `${(y / r.height) * 2 - 1}`);
  };

  const rest = (e: MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    el.style.setProperty("--px", "0");
    el.style.setProperty("--py", "0");
  };

  return (
    <article
      className={`pcard ${p.status === "live" ? "pcard-live" : ""}`}
      onMouseMove={spot}
      onMouseLeave={rest}
      data-reveal
      data-reveal-index={index}
    >
      <Link href={`/work/${p.slug}`} className="pcard-art" aria-label={`${p.name}, read more`}>
        <ProjectArt p={p} priority={index < 2} />
        <div className="pcard-art-top">
          <span className="pill pill-glass mono" style={{ letterSpacing: "0.06em" }}>
            {String(index + 1).padStart(2, "0")}
          </span>
          <StatusPill status={p.status} glass />
        </div>
        {p.chain && (
          <div className="pcard-art-bottom">
            <span className="pill pill-glass">{p.chain}</span>
          </div>
        )}
      </Link>

      <div className="pcard-body">
        <div className="pcard-head">
          <div style={{ minWidth: 0 }}>
            <h3>{p.name}</h3>
            <p className="pcard-line">{p.line}</p>
          </div>
          <Link href={`/work/${p.slug}`} className="open-icon" aria-hidden="true" tabIndex={-1}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>

        <div className="pcard-stats">
          <div>
            <div className="k">SHIPPED</div>
            <div className="v">{monthLabel(p.shipped)}</div>
          </div>
          <div>
            <div className="k">LAST PUSH</div>
            <div className="v" suppressHydrationWarning>{lastPush ? ago(lastPush) : p.repo ? "not yet" : "private"}</div>
          </div>
          <div>
            <div className="k">{commits ? "PUSHES" : "BUILT WITH"}</div>
            <div className="v">{commits ? commits : p.stack.length}</div>
          </div>
        </div>

        <div className="tagrow">
          {p.stack.slice(0, 4).map((t) => (
            <span key={t} className="tag">
              {t}
            </span>
          ))}
        </div>

        <div className="pcard-foot">
          <span className="pcard-when">{p.kind === "client" ? "client work" : p.kind}</span>
          <span style={{ display: "flex", gap: 8 }}>
            {p.url && (
              <a
                href={p.url}
                target="_blank"
                rel="noopener"
                className="btn btn-ghost"
                style={{ height: 28, padding: "0 10px", fontSize: 13 }}
              >
                Open ↗
              </a>
            )}
            <Link
              href={`/work/${p.slug}`}
              className="btn btn-ghost"
              style={{ height: 28, padding: "0 10px", fontSize: 13 }}
            >
              Read →
            </Link>
          </span>
        </div>
      </div>
    </article>
  );
}
