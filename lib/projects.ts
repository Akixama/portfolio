/**
 * Every project on the site, in one place. The board, the detail pages, the hero wall and the
 * home page all read from here, so a project is described once.
 *
 * Ten things, not everything. The practice repos, the prototypes that never left a demo ledger
 * and the ideas another project replaced are not on here. What is left is what someone can
 * open, or read the code of, and judge.
 */

export type Status = "live" | "beta" | "building";

export type Project = {
  slug: string;
  name: string;
  /** One short line. Shows on the card and under the detail title. */
  line: string;
  /** Two or three sentences. Shows on the detail page. */
  detail: string;
  /** What a visitor can go and do with it, in plain words. */
  does: string[];
  status: Status;
  /** The live product. Null when there is nothing a visitor can open. */
  url: string | null;
  /** Public GitHub repo name under Akixama, when the code is public. */
  repo: string | null;
  /** ISO month the first version went out. */
  shipped: string;
  stack: string[];
  /** Chain or platform, when it matters. */
  chain?: string;
  /** The honest caveat, stated on the project's own page. */
  caveat?: string;
  kind: "product" | "client" | "research";
  /**
   * The project's own picture, taken from the product itself: its banner, its share image or
   * its mark. `cover` fills the frame; `logo` sits contained and centred. Projects with no
   * art of their own fall back to a mark generated from the slug.
   */
  art?: {
    src: string;
    fit: "cover" | "logo";
    position?: string;
    /** The artwork has a light background of its own, so give it a plate to sit on. */
    plate?: boolean;
  };
  featured: boolean;
  /** The slab's own colour, lifted from the product, and what is legible printed on it. */
  color: string;
  on: string;
  /** What the page turns while this slab is in hand. Always light enough for ink type. */
  ground: string;
};

export const PROJECTS: Project[] = [
  {
    slug: "becoming",
    name: "Becoming",
    line: "A paid 31-day program you walk through a day at a time.",
    detail:
      "The First 31 Days of Becoming is a guided personal-growth programme by Becoming with Adeola Azaria. Someone pays once, gets an account, and is walked through one day at a time with their progress kept between sessions. Payment runs through Paystack because the audience is Nigerian, and everything behind it sits on Supabase.",
    does: [
      "Pay once with a card, bank transfer or USSD through Paystack",
      "Work through day 1 to day 31, one unlock at a time",
      "Pick up where you left off on any device",
    ],
    status: "live",
    url: "https://www.becomingwithadeolaazaria.com",
    repo: null,
    shipped: "2026-12",
    stack: ["Next.js", "Supabase", "Paystack", "TypeScript"],
    caveat: "Client work, so the code is private. The product is open to anyone.",
    kind: "client",
    art: { src: "/shots/becoming.webp", fit: "cover", position: "center top" },
    featured: true,
    color: "#f0d3ae",
    on: "#1d4433",
    ground: "#f4e2cb",
  },
  {
    slug: "shelter-rock",
    name: "Shelter Rock",
    line: "A church site with a staff area that remembers every member.",
    detail:
      "Shelter Rock Intl Christian Center needed a public site and, behind it, somewhere staff could keep member and first-timer records, events and gallery photos. The part that took the work is the messaging: welcomes, birthday greetings and service reminders that go out on a schedule in West Africa Time, over SMS and email.",
    does: [
      "Browse services, events and the gallery as a visitor",
      "Staff keep people, events and photos in one place",
      "Scheduled SMS and email with separate, opt-in permission per channel",
    ],
    status: "live",
    url: "https://shelterrockmissions.com",
    repo: null,
    shipped: "2026-10",
    stack: ["Next.js", "Cloudflare", "Drizzle", "BulkSMS", "Gmail API"],
    caveat:
      "Every message needs its own unchecked-by-default permission, and a provider accepting a message is not proof it arrived. Failed sends wait for staff rather than retrying on their own.",
    kind: "client",
    art: { src: "/shots/shelter-rock.webp", fit: "cover", position: "left top" },
    featured: true,
    color: "#0c6f7c",
    on: "#ffffff",
    ground: "#a9d2d3",
  },
  {
    slug: "noxxmint",
    name: "Noxxmint",
    line: "A Solana launchpad where the launch rules are checked on chain.",
    detail:
      "Most launchpads ask you to trust a promise about supply, vesting and who can sell. Noxxmint puts those rules where a program can check them, so the launch either matches what was published or it does not go through. Holdings stay private while a launch is filling.",
    does: [
      "Launch a token against rules that are verified on chain, not in a blog post",
      "Keep holdings private while a launch is still filling",
      "Read any past launch's rules and check them yourself",
    ],
    status: "beta",
    url: "https://noxxmint.com",
    repo: "noxxmint",
    shipped: "2026-12",
    stack: ["TypeScript", "Anchor", "Rust", "Solana"],
    chain: "Solana",
    caveat: "In beta. Private holdings are the part still being hardened.",
    kind: "product",
    art: { src: "/projects/noxxmint.svg", fit: "logo" },
    featured: true,
    color: "#161616",
    on: "#f4f2ed",
    ground: "#c9c7c1",
  },
  {
    slug: "onchain-wrapped",
    name: "Onchain Wrapped",
    line: "Paste your wallets, get a year of Solana trading as a story.",
    detail:
      "A Spotify-Wrapped for a trading year. Paste one wallet or several, and it reads the year off chain and turns it into a sequence of cards worth screenshotting: what you traded, what you held through, the one that got away.",
    does: [
      "Paste one or more Solana wallets, no connect needed",
      "Watch the year play back as a story",
      "Share a card straight to the timeline",
    ],
    status: "live",
    url: "https://wrappedonchain.com",
    repo: "onchain-wrapped",
    shipped: "2026-12",
    stack: ["TypeScript", "Next.js", "Solana RPC"],
    chain: "Solana",
    kind: "product",
    art: { src: "/shots/onchain-wrapped.webp", fit: "cover", position: "center top" },
    featured: true,
    color: "#8b3fd6",
    on: "#ffffff",
    ground: "#d9bff0",
  },
  {
    slug: "salvo",
    name: "Salvo",
    line: "A Solana-compatible chain with a block every 10 milliseconds.",
    detail:
      "Built from the Gatling paper: many consensus instances propose in turn and their blocks merge into one log, which is how the block time gets down to 10 ms. Transactions can be sealed so bots cannot read them before they land, which takes front-running off the table rather than pricing it in.",
    does: [
      "Watch the net run, a block every 10 ms, live",
      "Send a transaction and see it sealed and landed",
      "Try to break it, and read the report",
    ],
    status: "live",
    url: "https://salvo-net.vercel.app",
    repo: "salvo",
    shipped: "2026-11",
    stack: ["Rust", "TypeScript", "Next.js"],
    chain: "Solana-compatible",
    caveat:
      "The chain runs on a machine I turn on. If the site says Connecting, it is off, and the numbers will not move.",
    kind: "product",
    art: { src: "/shots/salvo.webp", fit: "cover", position: "center top" },
    featured: true,
    color: "#f59a1f",
    on: "#161616",
    ground: "#f9cf95",
  },
  {
    slug: "chaindrop",
    name: "Chaindrop",
    line: "Files that live inside Solana, open now or sealed until a date you pick.",
    detail:
      "Your browser cuts a file into small pieces and writes each one into its own Solana transaction. Anyone with the link can rebuild it and check that nothing changed. A file can also be sealed: it is encrypted first, and the key is one a public network only publishes at the time you chose, so nobody can open it early, me included. There is no server holding the files and no program of my own on the chain.",
    does: [
      "Drop a file and share it with one link",
      "Seal a file until a date, up to a year away",
      "Lock a message for 15 seconds on the home page, with no wallet",
    ],
    status: "live",
    url: "https://chaindrop.cc",
    repo: "chaindrop",
    shipped: "2026-12",
    stack: ["TypeScript", "React", "Solana", "drand"],
    chain: "Solana",
    caveat:
      "Drops are public and cannot be deleted from the chain. Uploads cost real SOL, about 0.0017 for a megabyte.",
    kind: "product",
    art: { src: "/shots/chaindrop.webp", fit: "cover", position: "center top" },
    featured: true,
    color: "#ff6a45",
    on: "#161616",
    ground: "#ffc7b5",
  },
  {
    slug: "airbag",
    name: "Airbag",
    line: "Liquidation cover for perps. Pay by the hour, get paid if you blow up.",
    detail:
      "An hourly premium buys cover on a Hyperliquid perp position. If the position is liquidated, a USDC pool pays out. It is insurance written as a contract instead of a promise, with a keeper watching positions and the pool's solvency visible rather than asserted.",
    does: [
      "Buy cover on an open Hyperliquid position by the hour",
      "Get paid from the USDC pool if you are liquidated",
      "Read the pool's size and exposure before you buy",
    ],
    status: "beta",
    url: "https://airbag-cover.vercel.app",
    repo: "airbag",
    shipped: "2026-12",
    stack: ["Solidity", "TypeScript", "Keeper"],
    chain: "Elysium",
    caveat:
      "A preview for now: the market prices are real, but the cover, the pool and the payouts on the site are sample data until it launches. Cover only pays on liquidation. A losing position you close yourself is not covered.",
    kind: "product",
    art: { src: "/shots/airbag.webp", fit: "cover", position: "left top" },
    featured: true,
    color: "#f7cf1d",
    on: "#161616",
    ground: "#f8e48c",
  },
  {
    slug: "oryn",
    name: "Oryn",
    line: "A Telegram trading bot and live token board for Elysium.",
    detail:
      "Trade any token on Elysium from Telegram: take profit, stop loss, limit orders and price alerts, with deposits from any chain and withdrawals out to HyperEVM. The web side is a live token board for the same market.",
    does: [
      "Trade from a Telegram chat, with TP, SL and limit orders",
      "Set price alerts on any Elysium token",
      "Deposit from any chain, withdraw to HyperEVM",
    ],
    status: "beta",
    // Offline since at least 23 Dec 2026. Put "https://oryn.bond" back when it answers again.
    url: null,
    repo: null,
    shipped: "2026-11",
    stack: ["TypeScript", "Telegram Bot API", "Viem"],
    chain: "Elysium",
    caveat: "Private beta. The board goes down when the node behind it does, and it is down right now, so there is no link here until it is back.",
    kind: "product",
    featured: false,
    color: "#d8452b",
    on: "#ffffff",
    ground: "#f1b3a4",
  },
  {
    slug: "leanpad",
    name: "Leanpad",
    line: "A trading desk where a proof checks the mint before your wallet signs.",
    detail:
      "Lean 4 reads the mint and the quote and has to discharge the obligation before a transaction is offered to a wallet. Instead of a risk score, you get a proof or a refusal, with the evidence attached. The toolchain under it compiles Solana programs from Lean and runs them on a verified JIT.",
    does: [
      "See the mint and the quote checked by Lean 4 before signing",
      "Read the proof evidence behind a pass or a refusal",
      "Sign only the transactions that cleared",
    ],
    status: "beta",
    url: "https://leanpad.live",
    repo: "leanpad",
    shipped: "2026-12",
    stack: ["Lean 4", "Rust", "sBPF", "TypeScript"],
    chain: "Solana",
    caveat:
      "Open on mainnet and still being hardened. A proof covers what it states and nothing more.",
    kind: "research",
    art: { src: "/shots/leanpad.webp", fit: "cover", position: "left top" },
    featured: false,
    color: "#2fa968",
    on: "#0d1f15",
    ground: "#aeddbf",
  },
  {
    slug: "rugout",
    name: "Rugout",
    line: "Paste a mint. See what the wallets are hiding.",
    detail:
      "Trading terminals show the numbers. Rugout connects ownership, coordinated entry timing, deployer history and contract permissions into one readable investigation of a Solana token, so you can tell a crowd from one person with ten wallets.",
    does: [
      "Paste a mint address and get an investigation, not a score",
      "See holders grouped by how they actually behaved",
      "Check what the deployer has done before",
    ],
    status: "live",
    url: "https://rugout.vercel.app",
    repo: "rugout",
    shipped: "2026-08",
    stack: ["JavaScript", "Solana RPC", "Data UX"],
    chain: "Solana",
    kind: "product",
    art: { src: "/shots/rugout.webp", fit: "cover", position: "left top" },
    featured: false,
    color: "#d3f84a",
    on: "#161616",
    ground: "#e4f5a2",
  },
];

export const bySlug = (slug: string) => PROJECTS.find((p) => p.slug === slug);

/** Oldest first. */
export const CHRONO = [...PROJECTS].sort((a, b) => a.shipped.localeCompare(b.shipped));

export const FEATURED = PROJECTS.filter((p) => p.featured);

/** The ones with real artwork, for the hero wall. */
export const WITH_ART = PROJECTS.filter((p) => p.art);

export const STATUS_LABEL: Record<Status, string> = {
  live: "Live",
  beta: "Beta",
  building: "Building",
};

/** Only states that are really changing move. */
export const STATUS_MOVES: Record<Status, boolean> = {
  live: true,
  beta: true,
  building: true,
};

/** The seven on the home page, in the order they pile up. */
export const DECK = ["becoming", "shelter-rock", "salvo", "onchain-wrapped", "chaindrop", "rugout", "airbag"].map(
  (s) => PROJECTS.find((p) => p.slug === s)!,
);
