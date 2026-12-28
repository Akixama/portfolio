/**
 * The six months, in order.
 *
 * This is the spine of the site. A portfolio is not a product index: the question a visitor
 * is really asking is how fast this person gets from not knowing a thing to shipping it, and
 * the answer here is an arc with dates on it. Months where nothing shipped still count, so
 * they are on here too; learning Rust in June is why November had a chain in it.
 *
 * `slugs` names the work that went out that month, so the timeline and the month rows read
 * from the same place as the project cards.
 */

export type Month = {
  /** ISO month, matching a project's `shipped`. */
  key: string;
  /** Three letters, for the axis. */
  short: string;
  /** The month written out. */
  label: string;
  /** What that month was, in a few words. */
  title: string;
  /** Two sentences at most. */
  note: string;
  /** What that month was built with. Three or four, no more. */
  stack: string[];
  /**
   * The picture for that month. Months that shipped something borrow their work's own
   * artwork; the months that shipped nothing get a drawing of what the month actually was,
   * because a month with no picture is a month that reads as filler.
   */
  shot: { src: string; fit: "cover" | "logo" | "draw"; position?: string; plate?: boolean };
  slugs: string[];
};

export const MONTHS: Month[] = [
  {
    key: "2026-06",
    short: "Jun",
    label: "June 2026",
    title: "Reading the Rust book",
    note: "Enums, a guessing game, a tax calculator. Nothing anyone would want to use, and the reason everything after it was possible.",
    stack: ["Rust", "Cargo"],
    shot: { src: "/months/jun.svg", fit: "draw" },
    slugs: [],
  },
  {
    key: "2026-07",
    short: "Jul",
    label: "July 2026",
    title: "Money moved, for the first time",
    note: "An Anchor tip jar: a link to share, and SOL landing in a wallet that was not mine. It is not on this site, but it is where the rest of it starts.",
    stack: ["Rust", "Anchor", "Solana"],
    shot: { src: "/months/jul.svg", fit: "draw" },
    slugs: [],
  },
  {
    key: "2026-08",
    short: "Aug",
    label: "August 2026",
    title: "Reading behaviour, not scores",
    note: "Rugout looks at a token's holders as a pattern of behaviour, so you can tell a real crowd from one person running ten wallets. The first thing I built that answered a question nobody else was answering.",
    stack: ["JavaScript", "Solana RPC"],
    shot: { src: "/shots/rugout.webp", fit: "draw" },
    slugs: ["rugout"],
  },
  {
    key: "2026-09",
    short: "Sep",
    label: "September 2026",
    title: "Learning the unglamorous half",
    note: "Auth, records, scheduled jobs, the things that have to survive a refresh and a power cut. No launches. This is the month that made October possible.",
    stack: ["Node.js", "Postgres", "Supabase"],
    shot: { src: "/months/sep.svg", fit: "draw" },
    slugs: [],
  },
  {
    key: "2026-10",
    short: "Oct",
    label: "October 2026",
    title: "Work somebody depends on",
    note: "Shelter Rock went live: a church's public site, its member records and its Sunday messaging. The first project where my mistake would cost someone else their morning.",
    stack: ["Next.js", "Cloudflare", "Drizzle"],
    shot: { src: "/shots/shelter-rock.webp", fit: "draw" },
    slugs: ["shelter-rock"],
  },
  {
    key: "2026-11",
    short: "Nov",
    label: "November 2026",
    title: "Building the hard thing on purpose",
    note: "Salvo, a chain with a block every ten milliseconds, built from the Gatling paper. Oryn, a trading bot people ran against a live market.",
    stack: ["Rust", "sBPF", "TypeScript"],
    shot: { src: "/shots/salvo.webp", fit: "draw" },
    slugs: ["salvo", "oryn"],
  },
  {
    key: "2026-12",
    short: "Dec",
    label: "December 2026",
    title: "First paying customer, and proofs",
    note: "Becoming, a 31-day programme built for a client, went live and got its first paying customer. Leanpad has Lean 4 discharge a proof before a wallet is ever asked to sign.",
    stack: ["TypeScript", "Next.js", "Lean 4", "Solana"],
    shot: { src: "/projects/becoming.png", fit: "cover", position: "center 30%" },
    slugs: ["becoming", "leanpad", "noxxmint", "onchain-wrapped", "chaindrop", "airbag"],
  },
];

export const FIRST_MONTH = MONTHS[0];
export const LAST_MONTH = MONTHS[MONTHS.length - 1];
