# Aki — portfolio

The portfolio of Alli Anjolaoluwa (Aki): web apps, client products and onchain tools, with a
live ship log read from GitHub.

## What is here

- **Home** — the ship-line hero, three live numbers, the recent push strip, six selected
  projects, how I work and the stack.
- **/work** — every project, filterable by status, kind and stack.
- **/work/[slug]** — a page per project: what it is, the facts, the catch, recent pushes.
- **/log** — the push history read from GitHub, by month, plus the order everything shipped in.
- **/about** — the year in order, what I will and will not claim, and an FAQ.
- **/contact** — a form that posts to my inbox.

## The ship line

`components/ShipLine.tsx` draws the hero object: one strand per project, fanning in from the
left and meeting at a single point, which runs out to the right as one line. The strands fire
on real pushes read from the GitHub event feed, oldest first, and strands with more pushes
behind them sit brighter. `components/ProjectMark.tsx` is the same shape, seeded from each
project's slug, so every card has its own picture and no two are alike.

## Where the numbers come from

`lib/github.ts` reads the repo list and the public event feed on the server, cached for half an
hour. If GitHub does not answer, the site falls back to a dated snapshot and the footer says
"as of" rather than claiming to be live. Set `GITHUB_TOKEN` in the environment to raise the rate
limit; it works without one.

Project facts live in `lib/projects.ts`. That is the only place to edit when something ships,
changes status or goes live.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build

```bash
npm run build
npm start
```

Deployed on Vercel with the standard Next.js settings.
