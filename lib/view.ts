/** Turns a GitHub snapshot into the few shapes the pages actually need. */

import { PROJECTS } from "./projects";
import type { Snapshot } from "./github";
import { ago } from "./format";

export type View = {
  snapshot: Snapshot;
  /** slug -> ISO of its repo's most recent push. */
  pushedAt: Record<string, string>;
  /** slug -> pushes counted in the live window. */
  pushCounts: Record<string, number>;
  /** What the header badge says. */
  shipLabel: string;
  shipMoving: boolean;
};

export function buildView(snapshot: Snapshot): View {
  const pushedAt: Record<string, string> = {};
  const pushCounts: Record<string, number> = {};

  // The repo list knows when every public repo was last pushed to, even when that push has
  // aged out of the event feed. Start there, then let the feed sharpen it.
  for (const p of PROJECTS) {
    if (!p.repo) continue;
    const at = snapshot.repoPushedAt[p.repo.toLowerCase()];
    if (at) pushedAt[p.slug] = at;
  }

  for (const p of snapshot.pushes) {
    if (!p.slug) continue;
    if (!pushedAt[p.slug] || p.at > pushedAt[p.slug]) pushedAt[p.slug] = p.at;
    pushCounts[p.slug] = (pushCounts[p.slug] ?? 0) + p.commits;
  }

  const shipLabel = snapshot.lastPush ? `Last ship ${ago(snapshot.lastPush)}` : "Ship log";

  // The badge only moves when the last push was recent enough that something really is in
  // flight. A running mark next to a three-week-old push would be fake liveness.
  const shipMoving =
    !!snapshot.lastPush && Date.now() - new Date(snapshot.lastPush).getTime() < 72 * 3600 * 1000;

  return { snapshot, pushedAt, pushCounts, shipLabel, shipMoving };
}

export const WORK_COUNT = PROJECTS.length;
