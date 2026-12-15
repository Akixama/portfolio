/**
 * The live numbers on this site come from GitHub, read on the server and cached.
 *
 * Two calls: the repo list (how much is public, when each thing was last pushed) and the
 * public event feed (the last few hundred pushes, which is what the ship line fires on and
 * what the ship log lists). If GitHub refuses or is slow, the site falls back to the
 * snapshot in `FALLBACK` and says "as of" that date rather than pretending to be live.
 */

import { PROJECTS } from "./projects";

const USER = "Akixama";
const API = "https://api.github.com";
/** Half an hour: fresh enough to be true, rare enough to stay inside the rate limit. */
export const revalidate = 1800;

export type Push = {
  /** Repo name as GitHub spells it. */
  repo: string;
  /** The project slug this repo belongs to, when it is one of mine on the board. */
  slug: string | null;
  message: string;
  sha: string;
  at: string;
  commits: number;
};

export type Snapshot = {
  /** True when this came from GitHub just now. */
  live: boolean;
  /** When the data was read. */
  asOf: string;
  publicRepos: number;
  /** Pushes seen in the public event feed (roughly the last 90 days). */
  recentCommits: number;
  /** ISO timestamp of the most recent push. */
  lastPush: string | null;
  /** Distinct repos pushed to in the event window. */
  activeRepos: number;
  pushes: Push[];
  /** Pushes per repo in the window, for the strand weights in the hero. */
  perRepo: Record<string, number>;
  /**
   * Repo name (lower case) -> when GitHub last saw a push to it. The event feed only keeps
   * about 300 events, so a repo that is real but quiet falls out of it; this does not.
   */
  repoPushedAt: Record<string, string>;
};

/** Read at build time if GitHub is unreachable. Honest, dated, and never shown as live. */
const FALLBACK: Snapshot = {
  live: false,
  asOf: "2026-12-15T00:00:00.000Z",
  publicRepos: 27,
  recentCommits: 0,
  lastPush: "2026-12-15T15:06:17.000Z",
  activeRepos: 8,
  pushes: [],
  perRepo: {},
  repoPushedAt: {},
};

const REPO_TO_SLUG = new Map<string, string>(
  PROJECTS.filter((p) => p.repo).map((p) => [p.repo!.toLowerCase(), p.slug]),
);

function headers(): HeadersInit {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    // A generic client name: GitHub asks for one, and it says nothing about who is browsing.
    "User-Agent": "portfolio-site",
  };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API}${path}`, {
      headers: headers(),
      next: { revalidate },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

type RepoRow = { name: string; fork: boolean; pushed_at: string; private: boolean };
type EventRow = {
  type: string;
  repo: { name: string };
  created_at: string;
  payload?: { size?: number; commits?: { message: string; sha: string }[] };
};

export async function getSnapshot(): Promise<Snapshot> {
  const [repos, events] = await Promise.all([
    get<RepoRow[]>(`/users/${USER}/repos?per_page=100&sort=pushed&type=owner`),
    get<EventRow[]>(`/users/${USER}/events/public?per_page=100`),
  ]);

  if (!repos && !events) return FALLBACK;

  const own = (repos ?? []).filter((r) => !r.fork && !r.private);
  const pushEvents = (events ?? []).filter((e) => e.type === "PushEvent");

  const pushes: Push[] = pushEvents.map((e) => {
    const repo = e.repo.name.split("/").pop() ?? e.repo.name;
    const head = e.payload?.commits?.[e.payload.commits.length - 1];
    return {
      repo,
      slug: REPO_TO_SLUG.get(repo.toLowerCase()) ?? null,
      message: (head?.message ?? "").split("\n")[0].slice(0, 110),
      sha: (head?.sha ?? "").slice(0, 7),
      at: e.created_at,
      commits: e.payload?.size ?? e.payload?.commits?.length ?? 1,
    };
  });

  const perRepo: Record<string, number> = {};
  for (const p of pushes) perRepo[p.repo] = (perRepo[p.repo] ?? 0) + p.commits;

  const repoPushedAt: Record<string, string> = {};
  for (const r of own) repoPushedAt[r.name.toLowerCase()] = r.pushed_at;

  const lastPush =
    pushes[0]?.at ??
    own.map((r) => r.pushed_at).sort().reverse()[0] ??
    FALLBACK.lastPush;

  return {
    live: true,
    asOf: new Date().toISOString(),
    publicRepos: own.length || FALLBACK.publicRepos,
    recentCommits: pushes.reduce((n, p) => n + p.commits, 0),
    lastPush,
    activeRepos: Object.keys(perRepo).length || FALLBACK.activeRepos,
    pushes,
    perRepo,
    repoPushedAt,
  };
}
