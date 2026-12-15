import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSnapshot } from "@/lib/github";
import { buildView } from "@/lib/view";
import { PROJECTS, bySlug, STATUS_LABEL } from "@/lib/projects";
import { PageHero, BigNumbers, Panel } from "@/components/PageHero";
import { StatusPill, Indicator } from "@/components/Indicators";
import { ProjectArt } from "@/components/ProjectArt";
import { ProjectCard } from "@/components/ProjectCard";
import { monthLabel, ago } from "@/lib/format";

export const revalidate = 1800;

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = bySlug(slug);
  if (!p) return { title: "Not found" };
  return { title: p.name, description: p.line };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = bySlug(slug);
  if (!p) notFound();

  const snapshot = await getSnapshot();
  const { pushedAt, pushCounts } = buildView(snapshot);

  const pushes = p.repo
    ? snapshot.pushes.filter((x) => x.repo.toLowerCase() === p.repo!.toLowerCase())
    : [];

  const related = PROJECTS.filter(
    (x) => x.slug !== p.slug && (x.chain === p.chain || x.kind === p.kind),
  ).slice(0, 3);

  const index = PROJECTS.findIndex((x) => x.slug === p.slug);

  return (
    <>
      <PageHero
        eyebrow={
          <>
            <StatusPill status={p.status} />
            <span className="eyebrow">
              {p.kind === "client" ? "Client work" : p.kind} · shipped {monthLabel(p.shipped)}
            </span>
          </>
        }
        title={p.name}
        sub={p.line}
        aside={
          <div style={{ display: "grid", gap: 18 }}>
            <div
              style={{
                borderRadius: "var(--r-l)",
                overflow: "hidden",
                border: "1px solid var(--line)",
                // An aspect, not a height: stacked under the title on a narrow screen the box
                // goes full width, and a fixed height would crop a screenshot in half.
                aspectRatio: "420 / 170",
              }}
            >
              <ProjectArt
                p={p}
                height={170}
                priority
                fill
                sizes="(max-width: 1040px) 100vw, 440px"
              />
            </div>
            <BigNumbers
              items={[
                { v: monthLabel(p.shipped), label: "shipped" },
                {
                  v: pushedAt[p.slug] ? ago(pushedAt[p.slug]) : p.repo ? "not yet" : "private",
                  label: "last push",
                },
                { v: p.stack.length, label: "in the stack" },
              ]}
            />
          </div>
        }
      >
        {p.url && (
          <a href={p.url} target="_blank" rel="noopener" className="btn btn-accent btn-lg">
            Open {p.name}
            <svg width="13" height="13" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        )}
        {p.repo && (
          <a
            href={`https://github.com/Akixama/${p.repo}`}
            target="_blank"
            rel="noopener"
            className="btn btn-lg"
          >
            Read the code
          </a>
        )}
        {!p.repo && <span className="pill">Private repo</span>}
        <Link href="/work" className="btn btn-ghost btn-lg">
          ← All work
        </Link>
      </PageHero>

      <div className="wrap page-body">
        <Panel title="What it is">
          <div className="open-grid" style={{ marginTop: 26 }}>
            <div>
              <p style={{ fontSize: 16, lineHeight: 1.7 }}>{p.detail}</p>
            </div>
            <div>
              <div className="ticks">
                {p.does.map((d) => (
                  <div className="tick" key={d}>
                    <Indicator status={p.status} />
                    <span>{d}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Panel>

        <Panel title="The facts">
          <div className="kv" style={{ marginTop: 20 }}>
            <div>Status</div>
            <div>
              {STATUS_LABEL[p.status]}
              {p.status === "live" && ", open to anyone right now"}
              {p.status === "beta" && ", open but still being hardened"}
              {p.status === "building" && ", not finished yet"}
            </div>
            <div>Shipped</div>
            <div>{monthLabel(p.shipped)}</div>
            {p.chain && (
              <>
                <div>Runs on</div>
                <div>{p.chain}</div>
              </>
            )}
            <div>Built with</div>
            <div>
              <span className="tagrow">
                {p.stack.map((s) => (
                  <span className="tag" key={s}>
                    {s}
                  </span>
                ))}
              </span>
            </div>
            <div>Code</div>
            <div>
              {p.repo ? (
                <a
                  href={`https://github.com/Akixama/${p.repo}`}
                  target="_blank"
                  rel="noopener"
                  className="accent"
                >
                  github.com/Akixama/{p.repo}
                </a>
              ) : (
                "Private. This one belongs to a client."
              )}
            </div>
            <div>Live at</div>
            <div>
              {p.url ? (
                <a href={p.url} target="_blank" rel="noopener" className="accent">
                  {p.url.replace(/^https?:\/\//, "")}
                </a>
              ) : (
                "Nothing to open yet."
              )}
            </div>
          </div>
        </Panel>

        {p.caveat && (
          <Panel title="The catch">
            <div className="notice" style={{ marginTop: 20, maxWidth: "48rem" }}>
              <Indicator status={p.status} />
              <span>{p.caveat}</span>
            </div>
          </Panel>
        )}

        {p.repo && (
          <Panel
            title="Recent pushes"
            note={
              pushes.length
                ? "From the GitHub public event feed, which goes back about 90 days."
                : undefined
            }
          >
            {pushes.length ? (
              <div className="log-rows" style={{ marginTop: 20 }}>
                {pushes.map((x, i) => (
                  <div className="log-row" key={`${x.sha}-${i}`}>
                    <div className="mono muted" style={{ fontSize: 13 }}>
                      {x.sha || "no sha"}
                    </div>
                    <div className="text-2" style={{ fontSize: 14, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>
                      {x.message || <span className="muted">no message</span>}
                    </div>
                    <div className="r mono muted" style={{ fontSize: 12.5 }}>
                      {ago(x.at)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty">
                No pushes to this repo in the last 90 days. The whole history is on{" "}
                <a href={`https://github.com/Akixama/${p.repo}`} target="_blank" rel="noopener">
                  GitHub →
                </a>
              </div>
            )}
          </Panel>
        )}

        {related.length > 0 && (
          <Panel
            title="Near this one"
            action={
              <Link href="/work" className="link-arrow" style={{ fontSize: 14 }}>
                All work
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M2 7h9M7.5 3.5 11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            }
          >
            <div className="board" style={{ marginTop: 24 }}>
              {related.map((r, i) => (
                <ProjectCard
                  key={r.slug}
                  p={r}
                  index={i}
                  lastPush={pushedAt[r.slug] ?? null}
                  commits={pushCounts[r.slug]}
                />
              ))}
            </div>
          </Panel>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 16,
            paddingTop: 8,
            flexWrap: "wrap",
          }}
        >
          <Link
            href={`/work/${PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length].slug}`}
            className="btn btn-ghost"
          >
            ← {PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length].name}
          </Link>
          <Link
            href={`/work/${PROJECTS[(index + 1) % PROJECTS.length].slug}`}
            className="btn btn-ghost"
          >
            {PROJECTS[(index + 1) % PROJECTS.length].name} →
          </Link>
        </div>
      </div>
    </>
  );
}
