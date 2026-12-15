"use client";

import { useMemo, useState } from "react";
import type { Project, Status } from "@/lib/projects";
import { STATUS_LABEL } from "@/lib/projects";
import { ProjectCard } from "./ProjectCard";

type Sort = "newest" | "oldest" | "pushed" | "name";

const SORTS: { k: Sort; label: string }[] = [
  { k: "newest", label: "Newest first" },
  { k: "pushed", label: "Last pushed" },
  { k: "oldest", label: "Oldest first" },
  { k: "name", label: "A to Z" },
];

/**
 * The board: search, a kind dropdown, a sort dropdown and status tabs with counts. Everything
 * filters in the browser, so it answers instantly; the project set is small enough that there
 * is no reason to go back to the server for it.
 */
export function WorkBoard({
  projects,
  pushedAt,
  pushCounts,
}: {
  projects: Project[];
  pushedAt: Record<string, string>;
  pushCounts: Record<string, number>;
}) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<Status | "all">("all");
  const [kind, setKind] = useState<string>("all");
  const [sort, setSort] = useState<Sort>("newest");

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: projects.length };
    for (const p of projects) c[p.status] = (c[p.status] ?? 0) + 1;
    return c;
  }, [projects]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = projects.filter((p) => {
      if (status !== "all" && p.status !== status) return false;
      if (kind !== "all" && p.kind !== kind) return false;
      if (!needle) return true;
      return (
        p.name.toLowerCase().includes(needle) ||
        p.line.toLowerCase().includes(needle) ||
        p.stack.some((s) => s.toLowerCase().includes(needle)) ||
        (p.chain ?? "").toLowerCase().includes(needle)
      );
    });

    out.sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "oldest") return a.shipped.localeCompare(b.shipped);
      if (sort === "pushed") {
        const av = pushedAt[a.slug] ?? "";
        const bv = pushedAt[b.slug] ?? "";
        return bv.localeCompare(av);
      }
      return b.shipped.localeCompare(a.shipped);
    });
    return out;
  }, [projects, q, status, kind, sort, pushedAt]);

  // Only offer a status something is actually in. A tab reading "Building 0" is a dead end.
  const tabs: (Status | "all")[] = [
    "all",
    ...(["live", "beta", "building"] as Status[]).filter((s) =>
      projects.some((p) => p.status === s)
    ),
  ];

  return (
    <>
      <div className="toolbar">
        <input
          className="input search"
          placeholder="Search by name, stack or chain…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search projects"
        />
        <select
          className="input"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
          aria-label="Kind"
        >
          <option value="all">All kinds</option>
          <option value="product">Products</option>
          <option value="client">Client work</option>
          <option value="research">Research</option>
        </select>
        <select
          className="input"
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          aria-label="Sort"
        >
          {SORTS.map((s) => (
            <option key={s.k} value={s.k}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, padding: "16px 0 22px", flexWrap: "wrap" }}>
        <div className="tabs" role="tablist" aria-label="Status">
          {tabs
            .filter((t) => t === "all" || counts[t])
            .map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                className="tab"
                aria-selected={status === t}
                onClick={() => setStatus(t)}
              >
                {t === "all" ? "All" : STATUS_LABEL[t]}
                <span className="count">{counts[t] ?? 0}</span>
              </button>
            ))}
        </div>
        <span className="eyebrow">
          {shown.length} of {projects.length} shown
        </span>
      </div>

      {shown.length ? (
        <div className="board">
          {shown.map((p, i) => (
            <ProjectCard
              key={p.slug}
              p={p}
              index={i}
              lastPush={pushedAt[p.slug] ?? null}
              commits={pushCounts[p.slug]}
            />
          ))}
        </div>
      ) : (
        <div className="empty">
          Nothing matches that.{" "}
          <button
            type="button"
            className="btn btn-ghost"
            style={{ height: 28, padding: "0 10px" }}
            onClick={() => {
              setQ("");
              setStatus("all");
              setKind("all");
            }}
          >
            Clear the filters →
          </button>
        </div>
      )}
    </>
  );
}
