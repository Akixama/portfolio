import type { Metadata } from "next";
import Link from "next/link";
import { getSnapshot } from "@/lib/github";
import { buildView } from "@/lib/view";
import { PROJECTS } from "@/lib/projects";
import { PageHero, Panel } from "@/components/PageHero";
import { ContactForm } from "@/components/ContactForm";
import { Indicator } from "@/components/Indicators";
import { ago } from "@/lib/format";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Tell me what you are building and by when. It goes straight to my inbox, and I usually reply within a day.",
};

export default async function ContactPage() {
  const snapshot = await getSnapshot();
  const { strands } = buildView(snapshot);

  const live = PROJECTS.filter((p) => p.status === "live").length;

  return (
    <>
      <PageHero
        strands={strands}
        pushes={snapshot.pushes}
        eyebrow="Open to work"
        title="Tell me what you're building."
        sub="Product work end to end, client builds, or a hard question about one of the projects. Say what it is and when you need it, and I will tell you straight away whether I am the right person."
      >
        <a href="mailto:allianjola@gmail.com" className="btn btn-lg">
          allianjola@gmail.com
        </a>
        <a href="https://github.com/Akixama" target="_blank" rel="noopener" className="btn btn-ghost btn-lg">
          GitHub ↗
        </a>
      </PageHero>

      <div className="wrap page-body">
        <Panel title="Send a message">
          <div style={{ marginTop: 26 }}>
            <ContactForm />
          </div>
        </Panel>

        <Panel title="Before you write">
          <div className="open-grid" style={{ marginTop: 26 }}>
            <div className="ticks">
              <div className="tick">
                <Indicator status="live" />
                <span>
                  I reply to everything, usually inside a day. If it has been three days, the mail
                  went missing — send it again.
                </span>
              </div>
              <div className="tick">
                <Indicator status="live" />
                <span>
                  {live} of the things on this site are live right now. Open one before you write
                  and tell me what you would change — that is the most useful first message.
                </span>
              </div>
              <div className="tick">
                <Indicator status="prototype" />
                <span>
                  I will say no if I am not the right person for it, rather than take it and go
                  quiet.
                </span>
              </div>
            </div>
            <div>
              <p>
                The quickest way to judge whether we would work well is to read some code. Nearly
                all of it is public, including the parts that are unfinished and the parts that are
                not very good.
              </p>
              <p>
                {snapshot.lastPush
                  ? `The last push was ${ago(snapshot.lastPush)}, so you are not looking at an archive.`
                  : "The ship log has the push history behind all of it."}
              </p>
              <div style={{ display: "flex", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
                <Link href="/work" className="btn">
                  See the work
                </Link>
                <Link href="/log" className="btn btn-ghost">
                  Ship log →
                </Link>
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </>
  );
}
