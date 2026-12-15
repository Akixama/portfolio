import type { Metadata } from "next";
import Link from "next/link";
import { getSnapshot } from "@/lib/github";
import { buildView } from "@/lib/view";
import { PROJECTS } from "@/lib/projects";
import { PageHero, BigNumbers, Panel } from "@/components/PageHero";
import { CountUp } from "@/components/CountUp";
import { Indicator } from "@/components/Indicators";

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
    b: "TipOnSol: an Anchor program, a shareable link, SOL arriving in a wallet that was not mine. Still up, still the clearest thing I have built.",
  },
  {
    when: "Aug 2026",
    t: "Looking at what wallets do",
    b: "Rugout and Lockstep. One reads a token's holders as behaviour instead of a score, the other trades migrations with keys that never leave the browser. This is where I stopped building demos.",
  },
  {
    when: "Oct 2026",
    t: "Work someone depends on",
    b: "Shelter Rock went live: a church's public site and, behind it, member records and messaging on a schedule. The first project where a mistake would cost somebody something real.",
  },
  {
    when: "Nov 2026",
    t: "A chain, and a trading desk",
    b: "Salvo, built from the Gatling paper, down to a block every 10 ms with sealed transactions. Myrimdon and Oryn on Elysium. A fighting game, because the timeline deserved one.",
  },
  {
    when: "Dec 2026",
    t: "Proofs, and a product people pay for",
    b: "Becoming, which sells and delivers a 31-day programme to real customers. Noxxmint. Airbag. And the Lean 4 work: a verified sBPF JIT, and a trading desk that wants a proof before your wallet signs.",
  },
];

const FAQ = [
  {
    q: "What do you actually want to be hired for?",
    a: "Shipping the first working version of a product, end to end — interface, data, and the on-chain part if there is one. I am most useful early, when the thing does not exist yet and someone needs it to exist by a date.",
  },
  {
    q: "Is all of this really yours?",
    a: "Yes, and you can check: almost every project here links to its own public repo, with its commit history. The two client projects (Becoming and Shelter Rock) have private repos because they belong to clients, and their cards say so rather than quietly linking somewhere else.",
  },
  {
    q: "Some of these are prototypes. Why list them?",
    a: "Because calling a prototype a product is the thing I would least like to be caught doing. TagTip runs on a demo ledger. Stock Steward trades on paper. Leanpad is not finished. Each one says that on its own page, in those words.",
  },
  {
    q: "Which ones can you not break?",
    a: "Salvo runs on a machine I turn on, so it goes quiet when that machine is off. Oryn's board depends on a node I do not own. Anything with a devnet or a demo ledger behind it is not carrying real money and does not claim to.",
  },
  {
    q: "Do you work with formal verification seriously, or is it a flourish?",
    a: "Seriously, and recently. Lean SVM is a Lean 4 toolchain for Solana programs with a verified sBPF-to-x86-64 JIT. Leanpad is the product idea on top of it. It is the newest thing I do and the part I would most want a hard question about.",
  },
  {
    q: "Where are the numbers on this site from?",
    a: "GitHub, read on the server when the page is built and refreshed every half hour. The footer says exactly when. If GitHub does not answer, the site shows a dated snapshot and says so rather than guessing.",
  },
];

export default async function AboutPage() {
  const snapshot = await getSnapshot();
  const { strands } = buildView(snapshot);

  const chains = new Set(PROJECTS.map((p) => p.chain).filter(Boolean));

  return (
    <>
      <PageHero
        strands={strands}
        pushes={snapshot.pushes}
        eyebrow="About"
        title="Seventeen things in six months."
        sub="I started this year reading the Rust book. I am ending it with a verified JIT, a chain that does a block every 10 ms, and a product that takes card payments from real customers."
        aside={
          <BigNumbers
            items={[
              { v: <CountUp to={PROJECTS.length} />, label: "projects" },
              { v: <CountUp to={chains.size} />, label: "chains and platforms" },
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
                I&apos;m Alli Anjolaoluwa — Aki — a full stack developer in Lagos. I build the parts
                people touch and the parts underneath them, and I reach for Rust, Anchor or Solidity
                when a product genuinely needs to settle something on chain rather than because it
                sounds better in a pitch.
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
                Outside that, I will happily spend a weekend making a 16-bit fighting game out of
                nine people&apos;s profile pictures, and I think that is part of the same instinct.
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
                Every live link on this site resolves. I checked them, and the status pills are set
                from what is actually running, not from what I hoped would be.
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
              <Indicator status="prototype" />
              <span>
                Prototypes are labelled prototypes. TagTip and Stock Steward move no real money, and
                their own pages say so first.
              </span>
            </div>
            <div className="tick">
              <Indicator status="research" />
              <span>
                Research is labelled research. Leanpad is not finished and Lean SVM is a toolchain,
                not a product you can buy.
              </span>
            </div>
            <div className="tick">
              <Indicator status="archived" />
              <span>
                Sift is archived and marked archived. Rugout is where that idea actually went.
              </span>
            </div>
            <div className="tick">
              <Indicator status="beta" />
              <span>
                Nothing on this site is audited. If you are putting real money through an onchain
                thing I built, read the code first — that is why it is public.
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
              <div style={{ display: "flex", gap: 12, marginTop: 22, flexWrap: "wrap" }}>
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
          </div>
        </Panel>
      </div>
    </>
  );
}
