import Link from "next/link";
import { getSnapshot } from "@/lib/github";
import { buildView } from "@/lib/view";
import { PROJECTS, FEATURED } from "@/lib/projects";
import { ShipLine } from "@/components/ShipLine";
import { ShipLog } from "@/components/ShipLog";
import { ProjectCard } from "@/components/ProjectCard";
import { CountUp } from "@/components/CountUp";
import { BigNumbers } from "@/components/PageHero";
import { ago } from "@/lib/format";

export const revalidate = 1800;

const HOW = [
  {
    t: "Start from the thing itself",
    b: "Before any design, I find the one object the product is actually about — a tip jar, a launch, a liquidation, a 31-day streak — and build the interface out from that. It is why none of these sites look like each other.",
  },
  {
    t: "Ship narrow, ship whole",
    b: "A small thing that works end to end beats a big thing that half works. Every project here went out as something a stranger could finish using on the first try, then grew.",
  },
  {
    t: "Say the catch out loud",
    b: "If a thing is on a devnet, holds keys in your browser, trades on paper or needs my machine to be on, that sentence goes on the page. Nobody has ever been annoyed to be told early.",
  },
  {
    t: "Make the numbers checkable",
    b: "Every figure on this site is read from GitHub when the page is built, and the footer says when. If it cannot be checked, it does not get to be a number.",
  },
  {
    t: "Leave it running",
    b: "Shipping is not the end of the work. Nine of these are live right now, and most of them have had a push since they launched.",
  },
];

const STACK: { group: string; items: string[]; note: string }[] = [
  {
    group: "Front of the product",
    items: ["TypeScript", "React", "Next.js", "Tailwind", "Canvas"],
    note: "Where people actually touch the thing. Most of my hours go here.",
  },
  {
    group: "Behind it",
    items: ["Node.js", "Supabase", "Postgres", "Drizzle", "Cloudflare"],
    note: "Data that survives a refresh, and jobs that run whether or not anyone is watching.",
  },
  {
    group: "On chain",
    items: ["Rust", "Anchor", "Solana", "Solidity", "Viem", "EIP-7702"],
    note: "Reached for when a product needs to move value or settle something, not by default.",
  },
  {
    group: "Where it gets strict",
    items: ["Lean 4", "sBPF", "Proofs"],
    note: "Formal verification for the parts where a risk score is not good enough.",
  },
];

export default async function Home() {
  const snapshot = await getSnapshot();
  const { strands, pushedAt, pushCounts } = buildView(snapshot);

  const total = PROJECTS.length;
  const live = PROJECTS.filter((p) => p.status === "live").length;

  return (
    <>
      <section className="hero-xl">
        <ShipLine strands={strands} pushes={snapshot.pushes} />
        <div className="wrap hero-xl-in">
          <span className="eyebrow">Alli Anjolaoluwa · Lagos</span>

          <h1 className="display">
            <span className="accent">{total}</span> things shipped.
            <br />
            <span className="accent">{live}</span> of them still live.
          </h1>

          <p className="hero-sub">
            I&apos;m Aki. I build products end to end — the interface, the logic underneath it, and
            the on-chain program when one is needed. Everything is below, with the push history to
            back it up.
          </p>

          <div className="hero-actions">
            <Link href="/work" className="btn btn-accent btn-xl">
              See the work
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M2 7h9M7.5 3.5 11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <Link href="/contact" className="btn btn-quiet btn-xl">
              Get in touch
            </Link>
          </div>

          <div className="hero-numbers">
            <div>
              <div className="hn-v">
                <CountUp to={snapshot.publicRepos} />
              </div>
              <div className="hn-l">public repos on GitHub</div>
            </div>
            <div>
              <div className="hn-v">
                <CountUp to={snapshot.recentCommits} />
              </div>
              <div className="hn-l">commits in the last 90 days</div>
            </div>
            <div>
              <div className="hn-v">{snapshot.lastPush ? ago(snapshot.lastPush) : "—"}</div>
              <div className="hn-l">since the last push</div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap band">
        <div className="band-head">
          <div>
            <span className="eyebrow">Ship log</span>
            <h2 className="h2xl">Watch it ship.</h2>
          </div>
          <Link href="/log" className="link-arrow">
            Full history
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M2 7h9M7.5 3.5 11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
        <ShipLog pushes={snapshot.pushes} />
        <div className="panel-note">
          {snapshot.live
            ? "Read from the GitHub event feed, newest first. Each card carries its own timestamp — nothing here is replayed as if it just happened."
            : "GitHub did not answer when this page was built, so the strip is empty rather than filled with something invented."}
        </div>
      </section>

      <section className="wrap band">
        <div className="band-head">
          <div>
            <span className="eyebrow">Selected work</span>
            <h2 className="h2xl">Six worth opening.</h2>
          </div>
          <Link href="/work" className="link-arrow">
            All {total}
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M2 7h9M7.5 3.5 11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
        <div className="board">
          {FEATURED.map((p, i) => (
            <ProjectCard
              key={p.slug}
              p={p}
              index={i}
              lastPush={pushedAt[p.slug] ?? null}
              commits={pushCounts[p.slug]}
            />
          ))}
        </div>
      </section>

      <section className="wrap band">
        <div className="band-head">
          <div>
            <span className="eyebrow">How I work</span>
            <h2 className="h2xl">Five rules, kept.</h2>
          </div>
        </div>
        <div className="rows">
          {HOW.map((r, i) => (
            <div className="row" key={r.t} data-reveal data-reveal-index={i}>
              <div className="row-n">{String(i + 1).padStart(2, "0")}</div>
              <div className="row-t">{r.t}</div>
              <div className="row-b">{r.b}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap band">
        <div className="band-head">
          <div>
            <span className="eyebrow">Stack</span>
            <h2 className="h2xl">What it is built with.</h2>
          </div>
        </div>
        <div className="open-grid" style={{ marginTop: 34 }}>
          {STACK.map((s, i) => (
            <div key={s.group} data-reveal data-reveal-index={i}>
              <h3 className="h3xl">{s.group}</h3>
              <div className="tagrow" style={{ marginBottom: 14 }}>
                {s.items.map((it) => (
                  <span className="tag" key={it}>
                    {it}
                  </span>
                ))}
              </div>
              <p>{s.note}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap band" style={{ paddingBottom: 40 }}>
        <div className="band-head">
          <div>
            <span className="eyebrow">Working together</span>
            <h2 className="h2xl">Have something to build?</h2>
          </div>
        </div>
        <div className="open-grid" style={{ marginTop: 30 }}>
          <div>
            <p>
              I take on product work end to end, and I am happy to be the person who ships the
              first version. Two of the things on this site are client work: one sells a paid
              programme to Nigerian customers, the other runs a church&apos;s member records and
              its scheduled messaging.
            </p>
            <p>
              If you want to see how I write code rather than how I write about it, almost all of
              it is public on GitHub, including the half-finished parts.
            </p>
            <div style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
              <Link href="/contact" className="btn btn-accent btn-lg">
                Start a conversation
              </Link>
              <a
                href="https://github.com/Akixama"
                target="_blank"
                rel="noopener"
                className="btn btn-lg"
              >
                Read the code
              </a>
            </div>
          </div>
          <div>
            <BigNumbers
              items={[
                { v: <CountUp to={live} />, label: "live right now" },
                { v: <CountUp to={PROJECTS.filter((p) => p.url).length} />, label: "you can open today" },
                { v: <CountUp to={PROJECTS.filter((p) => p.repo).length} />, label: "with public code" },
              ]}
            />
            <p style={{ marginTop: 26, color: "var(--text-2)", fontSize: 15, lineHeight: 1.65 }}>
              The two client projects have private repos, which is why those counts differ. Every
              other thing on this site can be read line by line.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
