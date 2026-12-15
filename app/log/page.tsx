import type { Metadata } from "next";
import Link from "next/link";
import { getSnapshot } from "@/lib/github";
import { buildView } from "@/lib/view";
import { CHRONO } from "@/lib/projects";
import { PageHero, BigNumbers, Panel } from "@/components/PageHero";
import { ShipLogRows } from "@/components/ShipLog";
import { CountUp } from "@/components/CountUp";
import { StatusPill } from "@/components/Indicators";
import { monthLabel, ago } from "@/lib/format";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "Ship log",
  description:
    "Every push from the last 90 days, read live from GitHub, plus the order everything shipped in.",
};

export default async function LogPage() {
  const snapshot = await getSnapshot();
  const { strands } = buildView(snapshot);

  const repos = new Set(snapshot.pushes.map((p) => p.repo)).size;

  return (
    <>
      <PageHero
        strands={strands}
        pushes={snapshot.pushes}
        eyebrow={snapshot.live ? "Read live from GitHub" : "From the last good read"}
        title="Everything, as it went out."
        sub="The ship line in the background fires on these pushes. This is the list behind it — real commits, in order, with the time each one happened."
        aside={
          <BigNumbers
            items={[
              { v: <CountUp to={snapshot.recentCommits} />, label: "commits, 90 days" },
              { v: <CountUp to={repos} />, label: "repos touched" },
              {
                v: snapshot.lastPush ? ago(snapshot.lastPush) : "—",
                label: "since the last one",
              },
            ]}
          />
        }
      >
        <Link href="/work" className="btn btn-lg">
          See the projects
        </Link>
        <a
          href="https://github.com/Akixama"
          target="_blank"
          rel="noopener"
          className="btn btn-ghost btn-lg"
        >
          GitHub ↗
        </a>
      </PageHero>

      <div className="wrap page-body">
        <Panel
          title="Pushes"
          note={
            snapshot.live
              ? "GitHub's public event feed holds roughly the last 300 events, so this list thins out as it goes back. Private repos do not appear here at all — Becoming and Shelter Rock are missing from it for that reason, not for lack of work."
              : "GitHub did not answer when this page was built. Rather than invent a list, there is none."
          }
        >
          <div style={{ marginTop: 8 }}>
            <ShipLogRows pushes={snapshot.pushes} />
          </div>
        </Panel>

        <Panel title="The order it all shipped in">
          <div className="log-rows" style={{ marginTop: 22 }}>
            {[...CHRONO].reverse().map((p) => (
              <div className="log-row" key={p.slug} style={{ gridTemplateColumns: "150px minmax(0,1fr) 120px" }}>
                <div>
                  <Link href={`/work/${p.slug}`} className="link-arrow" style={{ fontSize: 15 }}>
                    {p.name}
                  </Link>
                </div>
                <div className="text-2" style={{ fontSize: 14, minWidth: 0 }}>
                  {p.line}
                </div>
                <div className="r">
                  <span className="mono muted" style={{ fontSize: 12.5 }}>
                    {monthLabel(p.shipped)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Where each one stands">
          <div className="log-rows" style={{ marginTop: 22 }}>
            {CHRONO.slice()
              .reverse()
              .map((p) => (
                <div className="log-row" key={p.slug} style={{ gridTemplateColumns: "150px minmax(0,1fr) 120px" }}>
                  <div>
                    <Link href={`/work/${p.slug}`}>{p.name}</Link>
                  </div>
                  <div className="text-2" style={{ fontSize: 14 }}>
                    {p.url ? (
                      <a href={p.url} target="_blank" rel="noopener" className="mono" style={{ fontSize: 13 }}>
                        {p.url.replace(/^https?:\/\//, "")} ↗
                      </a>
                    ) : (
                      <span className="muted">nothing to open yet</span>
                    )}
                  </div>
                  <div className="r">
                    <StatusPill status={p.status} />
                  </div>
                </div>
              ))}
          </div>
        </Panel>
      </div>
    </>
  );
}
