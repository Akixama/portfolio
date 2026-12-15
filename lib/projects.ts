/**
 * Every project on the site, in one place. The board, the detail pages, the ship line
 * and the home page all read from here, so a project is described once.
 *
 * `shipped` is the month the thing first went out. `repo` is the GitHub name where the
 * code is public; private client work has no repo and says so. `strand` is the project's
 * line in the ship-line hero, ordered oldest first so the hero reads left to right.
 */

export type Status = "live" | "beta" | "building" | "prototype" | "research" | "archived";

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
  /** Shown on the detail page as the honest caveat. */
  caveat?: string;
  /**
   * The project's own picture, taken from the product itself: its banner, its share image or
   * its mark. `cover` fills the card edge to edge; `logo` sits centred on the generated ship
   * mark. Projects with no art of their own show the mark alone, which is still their own
   * shape — seeded from the slug — rather than a blank square.
   */
  art?: { src: string; fit: "cover" | "logo"; position?: string };
  kind: "product" | "client" | "research" | "toy";
  featured: boolean;
};

export const PROJECTS: Project[] = [
  {
    slug: "becoming",
    name: "Becoming",
    line: "A 31-day program people pay for and walk through a day at a time.",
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
    art: { src: "/projects/becoming.png", fit: "cover", position: "center 34%" },
    kind: "client",
    featured: true,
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
    chain: undefined,
    caveat:
      "Every message needs its own unchecked-by-default permission, and a provider accepting a message is not proof it arrived. Failed sends wait for staff rather than retrying on their own.",
    art: { src: "/projects/shelter-rock.png", fit: "logo" },
    kind: "client",
    featured: true,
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
    art: { src: "/projects/noxxmint.svg", fit: "logo" },
    kind: "product",
    featured: true,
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
    art: { src: "/projects/onchain-wrapped.png", fit: "cover" },
    kind: "product",
    featured: true,
  },
  {
    slug: "myrimdon",
    name: "Myrimdon",
    line: "Launch a token on Elysium across ten wallets in one transaction.",
    detail:
      "Pick one of eight launchpads on Elysium, and the token, the dev buy and up to nine other wallet buys go out together in a single transaction. Afterwards you sell from exactly the wallets you choose, or move everything back to the dev wallet. Every launch and sale is simulated against live mainnet before it runs.",
    does: [
      "Launch on any of eight Elysium launchpads",
      "Buy from the dev wallet plus up to nine others, together",
      "Browse every coin on Elysium and buy with up to ten wallets at once",
    ],
    status: "live",
    url: "https://myrimdon.com",
    repo: "myrmidon",
    shipped: "2026-11",
    stack: ["TypeScript", "Solidity", "EIP-7702", "Viem"],
    chain: "Elysium",
    caveat:
      "Buys are capped per wallet, there is a 5% price floor on every buy and sale, and the kit takes 2% of HYPE spent on a launch. All of it is stated in the app before you sign.",
    art: { src: "/projects/myrimdon.png", fit: "logo" },
    kind: "product",
    featured: true,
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
    art: { src: "/projects/salvo.svg", fit: "logo" },
    kind: "product",
    featured: true,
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
    status: "live",
    url: "https://airbag-cover.vercel.app",
    repo: "airbag",
    shipped: "2026-12",
    stack: ["Solidity", "TypeScript", "Keeper"],
    chain: "Elysium",
    caveat: "Cover only pays on liquidation. A losing position you close yourself is not covered.",
    art: { src: "/projects/airbag.png", fit: "cover" },
    kind: "product",
    featured: false,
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
    url: "https://oryn.bond",
    repo: null,
    shipped: "2026-11",
    stack: ["TypeScript", "Telegram Bot API", "Viem"],
    chain: "Elysium",
    caveat: "Private beta. The board goes down when the node behind it does.",
    kind: "product",
    featured: false,
  },
  {
    slug: "leanpad",
    name: "Leanpad",
    line: "A trading desk where a proof checks the mint before your wallet signs.",
    detail:
      "Lean 4 reads the mint and the quote and has to discharge the obligation before a transaction is offered to a wallet. Instead of a risk score, you get a proof or a refusal, with the evidence attached.",
    does: [
      "See the mint and the quote checked by Lean 4 before signing",
      "Read the proof evidence behind a pass or a refusal",
      "Sign only the transactions that cleared",
    ],
    status: "building",
    url: null,
    repo: "leanpad",
    shipped: "2026-12",
    stack: ["Lean 4", "Rust", "TypeScript"],
    chain: "Solana",
    caveat: "Still being built. A proof covers what it states and nothing more.",
    kind: "research",
    featured: false,
  },
  {
    slug: "lean-svm",
    name: "Lean SVM",
    line: "A verified sBPF to x86-64 JIT, and a workbench for the proofs.",
    detail:
      "A Lean 4 toolchain for Solana programs: a compiler down to sBPF, a formally verified sBPF-to-x86-64 JIT that drops in for LiteSVM, and a workbench that compiles, runs, compares and lets you inspect the proof evidence.",
    does: [
      "Compile a Solana program from Lean 4 to sBPF",
      "Run it on a verified JIT with no undefined behaviour",
      "Compare runs and inspect the evidence in the workbench",
    ],
    status: "research",
    url: null,
    repo: "lean-lab",
    shipped: "2026-12",
    stack: ["Lean 4", "Rust", "sBPF"],
    chain: "Solana",
    kind: "research",
    featured: false,
  },
  {
    slug: "ng-ct",
    name: "NG-CT",
    line: "A 16-bit fighting game starring nine people from the timeline.",
    detail:
      "Nine people from Nigerian crypto Twitter as fighters: their real profile pictures as heads, their moves pulled from their own posts, and a transformation for every super. It runs in a browser, it is fast, and it is a joke that took real work.",
    does: [
      "Pick a fighter and play in the browser",
      "Land a super and watch the transformation",
      "Recognise the moves if you were there",
    ],
    status: "live",
    url: "https://ng-ct.vercel.app",
    repo: "ng-ct",
    shipped: "2026-11",
    stack: ["Canvas", "JavaScript", "Sprites"],
    kind: "toy",
    featured: false,
  },
  {
    slug: "lockstep",
    name: "Lockstep",
    line: "A browser console for pump.fun migration trading, keys never leave.",
    detail:
      "Watches pump.fun launches, waits for a token to migrate to PumpSwap, and buys once it lands inside a market-cap window. Exits on a profit target, in timed slices, or forced after the window. Trading keypairs are generated or imported in the browser, encrypted locally, and never sent anywhere.",
    does: [
      "Buy a token the moment it migrates inside your window",
      "Exit on target, in slices, or on a forced timer",
      "Keep keys on your own device, encrypted",
    ],
    status: "prototype",
    url: "https://lockstep-rust.vercel.app",
    repo: "lockstep",
    shipped: "2026-08",
    stack: ["TypeScript", "Solana web3.js", "WebCrypto"],
    chain: "Solana",
    caveat: "Runs entirely client-side. That is the point, and it is also the limit.",
    kind: "product",
    featured: false,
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
    art: { src: "/projects/rugout.svg", fit: "logo" },
    kind: "product",
    featured: false,
  },
  {
    slug: "stock-steward",
    name: "Stock Steward",
    line: "Investing guardrails that keep a receipt for every decision.",
    detail:
      "Set limits you actually mean, and every decision made under them produces a receipt you can open and argue with. The automatic agent is paper-only on purpose: the point is to see whether the rules hold up before any money is involved.",
    does: [
      "Save limits and have them enforced, not suggested",
      "Open the receipt behind any decision",
      "Run the agent on paper and judge it",
    ],
    status: "prototype",
    url: null,
    repo: "stock-steward",
    shipped: "2026-11",
    stack: ["TypeScript", "Next.js"],
    caveat: "Paper trading only. It never places a real order.",
    kind: "product",
    featured: false,
  },
  {
    slug: "tagtip",
    name: "TagTip",
    line: "Send USDC from a reply on X.",
    detail:
      "A vertical slice that proves the hard parts of tipping from a post: parsing the command, capping fees, budget rules, pause and revoke, pending tips, and the whole claim state machine a recipient walks through. It runs on a demo ledger, before any real funds.",
    does: [
      "Tip from a reply and see the command parsed",
      "Watch a recipient claim, or a tip expire",
      "Pause or revoke, and see the budget hold",
    ],
    status: "prototype",
    url: "https://tagtip.vercel.app",
    repo: "tagtip",
    shipped: "2026-10",
    stack: ["JavaScript", "USDC", "State machines"],
    caveat: "Demo ledger. No real money moves, and that is deliberate.",
    kind: "product",
    featured: false,
  },
  {
    slug: "tiponsol",
    name: "TipOnSol",
    line: "A tip jar on Solana with a link you can share.",
    detail:
      "Anyone gets a shareable link, fans tip in SOL directly on chain, and the owner withdraws whenever they like. The first thing I shipped with Anchor, and the one that is still up.",
    does: [
      "Make a tip jar and share its link",
      "Tip in SOL straight on chain",
      "Withdraw at any time",
    ],
    status: "live",
    url: "https://tiponsol.com",
    repo: "TipJar",
    shipped: "2026-07",
    stack: ["Rust", "Anchor", "Solana web3.js", "Phantom"],
    chain: "Solana",
    kind: "product",
    featured: false,
  },
  {
    slug: "sift",
    name: "Sift",
    line: "Token intelligence without the noise.",
    detail:
      "Turns holder concentration, deployer history and suspicious activity into one fast, readable verdict. Rugout is where this idea went next.",
    does: ["Read a token's concentration and history at a glance"],
    status: "archived",
    url: null,
    repo: "sift",
    shipped: "2026-07",
    stack: ["JavaScript", "APIs"],
    chain: "Solana",
    kind: "product",
    featured: false,
  },
];

export const bySlug = (slug: string) => PROJECTS.find((p) => p.slug === slug);

/** Oldest first: the order the ship line draws its strands in. */
export const CHRONO = [...PROJECTS].sort((a, b) => a.shipped.localeCompare(b.shipped));

export const FEATURED = PROJECTS.filter((p) => p.featured);

export const STATUS_LABEL: Record<Status, string> = {
  live: "Live",
  beta: "Beta",
  building: "Building",
  prototype: "Prototype",
  research: "Research",
  archived: "Archived",
};

/** Only these move. The rest draw still, because nothing about them is changing right now. */
export const STATUS_MOVES: Record<Status, boolean> = {
  live: true,
  beta: true,
  building: true,
  prototype: false,
  research: false,
  archived: false,
};
