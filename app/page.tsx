import Link from "next/link";
import { getSnapshot } from "@/lib/github";
import { buildView } from "@/lib/view";
import { PROJECTS, FEATURED, bySlug } from "@/lib/projects";
import { MONTHS } from "@/lib/story";
import { Timeline } from "@/components/Timeline";
import { Lines, Magnetic } from "@/components/Motion";
import { ProjectCard } from "@/components/ProjectCard";
import { CountUp } from "@/components/CountUp";
import { ago, word } from "@/lib/format";

export const revalidate = 1800;

const HOW = [
  {
    t: "Start from the thing itself",
    b: "Before any design I find the one object a product is really about: a launch, a liquidation, a 31-day streak. The interface gets built outward from that. It is why none of these look like each other.",
  },
  {
    t: "Ship narrow, ship whole",
    b: "A small thing that works end to end beats a big thing that half works. Everything here went out as something a stranger could finish using on the first try, and grew from there.",
  },
  {
    t: "Say the catch out loud",
    b: "If a thing runs on a machine I turn on, or is still being hardened, that sentence goes on the page. Nobody has ever been annoyed to be told early.",
  },
  {
    t: "Make the numbers checkable",
    b: "Every figure on this site is read from GitHub while the page builds, and the footer says when. If it cannot be checked, it does not get to be a number.",
  },
  {
    t: "Leave it running",
    b: "Shipping is not the end of the work. Most of these are live right now, and most have had a push since they launched.",
  },
];

const STACK = [
  {
    group: "What people touch",
    items: ["TypeScript", "React", "Next.js", "Tailwind", "Canvas"],
    note: "Most of my hours go here, because this is the part that decides whether anyone comes back.",
  },
  {
    group: "What holds it up",
    items: ["Node.js", "Supabase", "Postgres", "Drizzle", "Cloudflare"],
    note: "Data that survives a refresh, and jobs that run whether or not anyone is watching.",
  },
  {
    group: "When value has to move",
    items: ["Rust", "Anchor", "Solana", "Solidity", "Viem"],
    note: "Reached for when a product genuinely needs to settle something, never by default.",
  },
  {
    group: "When a score is not enough",
    items: ["Lean 4", "sBPF", "Proofs"],
    note: "Formal verification, for the parts where being fairly sure is not the same as knowing.",
  },
];

export default async function Home() {
  const snapshot = await getSnapshot();
  const { pushedAt, pushCounts } = buildView(snapshot);

  const total = PROJECTS.length;
  const live = PROJECTS.filter((p) => p.status === "live").length;
  const clients = PROJECTS.filter((p) => p.kind === "client").length;

  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-text">
          <span className="eyebrow">Alli Anjolaoluwa, and everyone calls me Aki</span>

          <Lines lines={["June, the Rust book.", `December, ${word(total)} products.`]} />

          <p className="hero-sub">
            I build the part people touch and everything underneath it, then I ship it. Paid
            client work accounts for {word(clients)} of the things on this page, and {word(live)}{" "}
            of them are open right now, so you can go and use every one.
          </p>

          <div className="hero-actions">
            <Magnetic strength={0.34}>
              <Link href="/work" className="btn btn-accent btn-xl">
                See the work
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M2 7h9M7.5 3.5 11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </Magnetic>
            <Magnetic strength={0.22}>
              <Link href="/contact" className="btn btn-quiet btn-xl">
                Get in touch
              </Link>
            </Magnetic>
          </div>
          </div>

          <Timeline />
        </div>
      </section>

      <section className="wrap band">
        <div className="band-head">
          <div>
            <span className="eyebrow">How it went</span>
            <h2 className="h2xl">Six months, month by month.</h2>
          </div>
          <p className="band-side">
            Three of these months shipped nothing at all. They are still on here, because they are
            the reason the others could.
          </p>
        </div>

        <ol className="arc">
          {MONTHS.map((m, i) => (
            <li className="arc-row" key={m.key} data-reveal data-reveal-index={i}>
              <div className="arc-m mono">{m.short}</div>
              <div className="arc-body">
                <h3 className="arc-t">{m.title}</h3>
                <p className="arc-n">{m.note}</p>
                {m.slugs.length > 0 && (
                  <div className="arc-ships">
                    {m.slugs.map((s) => {
                      const p = bySlug(s);
                      if (!p) return null;
                      return (
                        <Link className="arc-ship" href={`/work/${p.slug}`} key={s}>
                          {p.name}
                          <svg width="11" height="11" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                            <path d="M2 7h9M7.5 3.5 11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>

        <div className="arc-proof" data-reveal>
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
            <div className="hn-v">{snapshot.lastPush ? ago(snapshot.lastPush) : "recently"}</div>
            <div className="hn-l">since the last push</div>
          </div>
          <p className="arc-proof-note">
            {snapshot.live
              ? "Read from GitHub while this page was built, and refreshed every half hour. The footer says exactly when."
              : "GitHub did not answer when this page was built, so these are a dated snapshot rather than a guess."}
          </p>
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
            <span className="eyebrow">Tools</span>
            <h2 className="h2xl">What it gets built with.</h2>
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

      <section className="wrap band band-end">
        <div className="cta" data-reveal>
          <span className="eyebrow">Working together</span>
          <h2 className="h2xl">Have something that needs building?</h2>
          <p>
            I take product work end to end, and I am happy to be the person who ships the first
            version. One of the things here sells a paid programme to Nigerian customers; another
            runs a church&apos;s member records and its scheduled messaging. If you would rather
            judge the code than read about it, nearly all of it is public, half-finished parts
            included.
          </p>
          <div className="cta-actions">
            <Magnetic strength={0.34}>
              <Link href="/contact" className="btn btn-accent btn-xl">
                Start a conversation
              </Link>
            </Magnetic>
            <Magnetic strength={0.22}>
              <a
                href="https://github.com/Akixama"
                target="_blank"
                rel="noopener"
                className="btn btn-quiet btn-xl"
              >
                Read the code
              </a>
            </Magnetic>
          </div>
        </div>
      </section>
    </>
  );
}
