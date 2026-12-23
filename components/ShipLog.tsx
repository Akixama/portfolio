"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Push } from "@/lib/github";
import { ago } from "@/lib/format";
import { bySlug } from "@/lib/projects";

/**
 * The live strip: the most recent real pushes, newest first, each with when it happened.
 * These are not replayed as if they were new. Every card carries its own timestamp, and the
 * relative times are recomputed on the client so "4h ago" does not go stale behind a cache.
 */
export function ShipLog({ pushes, limit = 4 }: { pushes: Push[]; limit?: number }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const items = pushes.slice(0, limit);

  if (!items.length) {
    return (
      <div className="empty">
        Nothing from GitHub right now. The full history is on the{" "}
        <Link href="/log">ship log →</Link>
      </div>
    );
  }

  return (
    <div className="log-strip">
      {items.map((p, i) => {
        const project = p.slug ? bySlug(p.slug) : null;
        return (
          <div className="log-card" key={`${p.repo}-${p.at}-${i}`} style={{ animationDelay: `${i * 70}ms` }}>
            <span className="ind">
              <svg width="14" height="10" viewBox="0 0 14 10" fill="none" aria-hidden="true">
                <path d="M1 5h12" stroke="var(--line-strong)" strokeWidth="1.2" strokeLinecap="round" />
                <circle className={i === 0 ? "ind-run" : undefined} cx={i === 0 ? 2 : 11.5} cy="5" r="1.9" fill="var(--accent)" />
              </svg>
            </span>
            <span className="log-text">
              <span className="log-title">
                {project ? (
                  <Link href={`/work/${project.slug}`}>{project.name}</Link>
                ) : (
                  p.repo
                )}{" "}
                <span className="muted">· {p.commits === 1 ? "1 commit" : `${p.commits} commits`}</span>
              </span>
              <span className="log-meta" title={p.message}>
                {p.message || p.sha} · {ago(p.at, now ?? new Date(p.at).getTime() + 1)}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** The full list on the ship log page, grouped by month. */
export function ShipLogRows({ pushes }: { pushes: Push[] }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);

  if (!pushes.length) {
    return (
      <div className="empty">
        GitHub did not answer this time, so there is nothing to list. The projects themselves are
        on <Link href="/work">work →</Link>
      </div>
    );
  }

  const months: { key: string; label: string; items: Push[] }[] = [];
  for (const p of pushes) {
    const d = new Date(p.at);
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
    const last = months[months.length - 1];
    if (last && last.key === key) last.items.push(p);
    else months.push({ key, label, items: [p] });
  }

  return (
    <div>
      {months.map((m) => (
        <div key={m.key}>
          <div className="log-month">
            <h3>{m.label}</h3>
            <span className="eyebrow">
              {m.items.reduce((n, p) => n + p.commits, 0)} commits ·{" "}
              {new Set(m.items.map((p) => p.repo)).size} repos
            </span>
          </div>
          <div className="log-rows">
            {m.items.map((p, i) => {
              const project = p.slug ? bySlug(p.slug) : null;
              return (
                <div className="log-row" key={`${p.repo}-${p.at}-${i}`}>
                  <div style={{ minWidth: 0 }}>
                    {project ? (
                      <Link href={`/work/${project.slug}`} className="link-arrow" style={{ fontSize: 14 }}>
                        {project.name}
                      </Link>
                    ) : (
                      <a
                        href={`https://github.com/Akixama/${p.repo}`}
                        target="_blank"
                        rel="noopener"
                        className="mono"
                        style={{ fontSize: 13, color: "var(--text-2)" }}
                      >
                        {p.repo}
                      </a>
                    )}
                  </div>
                  <div className="text-2" style={{ fontSize: 14, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>
                    {p.message || <span className="muted">no message</span>}
                  </div>
                  <div className="r mono muted" style={{ fontSize: 12.5 }}>
                    {ago(p.at, now ?? new Date(p.at).getTime() + 1)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
