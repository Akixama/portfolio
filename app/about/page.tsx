import type { Metadata } from "next";
import Link from "next/link";
import { getSnapshot } from "@/lib/github";
import { buildView } from "@/lib/view";
import { PROJECTS } from "@/lib/projects";
import { PageHero, BigNumbers, Panel } from "@/components/PageHero";
import { CountUp } from "@/components/CountUp";
import { Indicator, Dash } from "@/components/Indicators";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "About",
  description:
    "Who I am, how the year went, what I will and will not claim, and the honest trade-offs in the things on this site.",
};

const STORY = [
  {
    when: "Jun 2026",
    t: "Rust, from the book",
    b: "Enums, a guessing game, a tax calculator. Unglamorous, and the reason Anchor made sense a month later rather than a year later.",
  },
  {
    when: "Jul 2026",
    t: "The first thing on chain",
    b: "An Anchor tip jar: a shareable link, and SOL arriving in a wallet that was not mine. It is not on this site any more, but it is the point everything after it started from.",
  },
  {
    when: "Aug 2026",
    t: "Looking at what wallets do",
    b: "Rugout. Reading a token's holders as behaviour instead of a score, so you can tell a crowd from one person with ten wallets. This is where I stopped building demos.",
  },
  {
    when: "Oct 2026",
    t: "Work someone depends on",
    b: "Shelter Rock went live: a church's public site and, behind it, member records and messaging on a schedule. The first project where a mistake would cost somebody something real.",
  },
  {
    when: "Nov 2026",
    t: "A chain, and a trading desk",
    b: "Salvo, built from the Gatling paper, down to a block every 10 ms with sealed transactions. Oryn on Elysium, a trading bot and a live token board that people actually ran against.",
  },
  {
    when: "Dec 2026",
    t: "Proofs, and a product people pay for",
    b: "Becoming, which sells and delivers a 31-day programme to real customers. Noxxmint. Airbag. And Leanpad, where a Lean 4 proof has to clear before a wallet is asked to sign.",
  },
];

const FAQ = [
  {
    q: "What do you actually want to be hired for?",
    a: "Shipping the first working version of a product, end to end: interface, data, and the on-chain part if there is one. I am most useful early, when the thing does not exist yet and someone needs it to exist by a date.",
  },
  {
    q: "Is all of this really yours?",
    a: "Yes, and you can check. Most projects here link to their own public repo, with the commit history. The two client projects, Becoming and Shelter Rock, have private repos because they belong to clients, and their cards say so rather than quietly linking somewhere else.",
  },
  {
    q: "Why only nine things?",
    a: "Because a long list is not the same as a strong one. The practice repos, the prototypes that never left a demo ledger, the weekend jokes and the ideas another project replaced are all off this site. What is left is what someone can open or read the code of, and judge.",
  },
  {
    q: "Which ones can you not break?",
    a: "Salvo runs on a machine I turn on, so it goes quiet when that machine is off. Oryn's board depends on a node I do not own. Noxxmint is in beta and says so. Each of those sentences is on the project's own page, not buried here.",
  },
  {
    q: "Do you work with formal verification seriously, or is it a flourish?",
    a: "Seriously, and recently. Leanpad has Lean 4 check a mint and a quote and discharge the obligation before a transaction is offered to a wallet, on a toolchain that compiles Solana programs from Lean and runs them on a verified JIT. It is the newest thing I do and the part I would most want a hard question about.",
  },
  {
    q: "Where are the numbers on this site from?",
    a: "GitHub, read on the server when the page is built and refreshed every half hour. The footer says exactly when. If GitHub does not answer, the site shows a dated snapshot and says so rather than guessing.",
  },
];

export default async function AboutPage() {
  const snapshot = await getSnapshot();
  buildView(snapshot);

  const chains = new Set(PROJECTS.map((p) => p.chain).filter(Boolean));
  const live = PROJECTS.filter((p) => p.status === "live").length;

  return (
    <>
      <PageHero
        eyebrow="About"
        title="Six months, nine products."
        sub="I started this year reading the Rust book. I am ending it with a chain that does a block every 10 ms, a proof checker standing between a quote and a wallet, and a product taking card payments from real customers."
        aside={
          <BigNumbers
            items={[
              { v: <CountUp to={PROJECTS.length} />, label: "products" },
              { v: <CountUp to={live} />, label: "live" },
              { v: <CountUp to={snapshot.publicRepos} />, label: "public repos" },
            ]}
          />
        }
      >
        <Link href="/work" className="btn btn-accent btn-lg">
          See the work
        </Link>
        <Link href="/contact" className="btn btn-ghost btn-lg">
          Get in touch
        </Link>
      </PageHero>

      <div className="wrap page-body">
        <Panel title="Who you would be working with">
          <div className="open-grid" style={{ marginTop: 26 }}>
            <div>
              <p style={{ fontSize: 16, lineHeight: 1.7 }}>
                I am Alli Anjolaoluwa, Aki. I am a full stack developer. I build the parts people
                touch and the parts underneath them, and I reach for Rust, Anchor or Solidity when a
                product genuinely needs to settle something on chain, not because it sounds better
                in a pitch.
              </p>
              <p style={{ fontSize: 16, lineHeight: 1.7 }}>
                Most of what I enjoy is the hour where a vague idea turns into something a stranger
                can finish using. That is also the hour most projects skip, which is why so much
                software is technically fine and still unusable.
              </p>
            </div>
            <div>
              <p>
                The newest thread is formal verification: using Lean 4 to prove things about Solana
                programs instead of scoring them. It is the hardest thing I have taken on and the
                one I would most like to be asked about.
              </p>
              <p>
                I also think the interface is the part most onchain work gets wrong, which is why
                even the proof checker has a page you can read rather than a JSON blob.
              </p>
            </div>
          </div>
        </Panel>

        <Panel title="How the year went">
          <div className="rows" style={{ marginTop: 26 }}>
            {STORY.map((s, i) => (
              <div className="row" key={s.when} data-reveal data-reveal-index={i}>
                <div className="row-n">{s.when}</div>
                <div className="row-t">{s.t}</div>
                <div className="row-b">{s.b}</div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel
          title="What I will and will not claim"
          note="If one of these turns out to be wrong, it is a bug on this page and I would like to be told."
        >
          <div className="ticks" style={{ marginTop: 24, maxWidth: "52rem" }}>
            <div className="tick">
              <Indicator status="live" />
              <span>
                Every live link on this site resolves. I checked them, and the status on each card
                is set from what is actually running, not from what I hoped would be.
              </span>
            </div>
            <div className="tick">
              <Indicator status="live" />
              <span>
                Every number here is read from GitHub and dated in the footer. Nothing is rounded up
                for effect.
              </span>
            </div>
            <div className="tick">
              <Indicator status="beta" />
              <span>
                Beta means beta. Noxxmint, Oryn and Leanpad are open, and each one says on its own
                page which part is still being hardened.
              </span>
            </div>
            <div className="tick">
              <Indicator status="beta" />
              <span>
                A proof covers what it states and nothing more. Leanpad checks a mint and a quote
                against stated rules; it does not certify that a token is safe, and its page says so.
              </span>
            </div>
            <div className="tick">
              <Dash />
              <span>
                Nothing on this site is audited. If you are putting real money through an onchain
                thing I built, read the code first. That is why it is public.
              </span>
            </div>
            <div className="tick">
              <Dash />
              <span>
                This is nine projects, not everything I have written. The rest is on GitHub if you
                want to go looking.
              </span>
            </div>
          </div>
        </Panel>

        <Panel title="Questions people actually ask">
          <div style={{ marginTop: 18 }}>
            {FAQ.map((f) => (
              <details className="faq" key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </Panel>

        <Panel title="Next step">
          <div className="open-grid" style={{ marginTop: 26 }}>
            <div>
              <p>
                If you have something to build, the fastest way in is the contact page. If you would
                rather judge the code than read about it, the GitHub profile has nearly all of it,
                unfinished parts included.
              </p>
              <p className="muted" style={{ fontSize: 14 }}>
                Working across {chains.size} chains and platforms, and happy to work in none of them
                if a product does not need one.
              </p>
              <div style={{ display: "flex", gap: 12, marginTop: 22, flexWrap: "wrap" }}>
                <Link href="/contact" className="btn btn-accent btn-lg">
                  Start a conversation
                </Link>
                <a href="https://github.com/Akixama" target="_blank" rel="noopener" className="btn btn-lg">
                  Read the code
                </a>
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </>
  );
}
