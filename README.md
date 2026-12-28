# Portfolio

The site at [anjola.org](https://anjola.org).

Ten products, most of them live. Dark ink on bone, with a moon that switches it to dark, and no
accent colour of its own: the colour comes from the projects, and the page turns to match
whichever one is in hand.

## The hero is a stack

A full stack developer, so: a stack of books, one per project, oldest at the bottom. They have
real physics, so you can grab one, throw it or knock the pile over. Clicking a book turns it to
face you and opens it, with the project printed on the pages.

It is drawn with three.js and cannon-es. Without WebGL, the same books are drawn with CSS 3D. A
plain list of links sits underneath for keyboards and screen readers, and shows itself if neither
version starts.

Below it, seven of the projects land as cards on a pile as you scroll. `DECK` in
`lib/projects.ts` picks them, and `LEAN` in `components/Deck.tsx` needs one value for each.

## Project pictures

Each project uses its own artwork or a screenshot. One with neither gets a typographic mark: its
name set very large in bone at low opacity, cropped by the frame, over a field of hairlines. How
many lines and where the name sits are seeded from the slug, so each one differs and each one is
stable.

## Live numbers

Repo count, commits in the last 90 days, last push time and the per-project push counts are read
from the GitHub REST API on the server and revalidated every 30 minutes (`revalidate = 1800`).
Two sources are combined: the repo list, which knows when every public repo was last pushed to,
and the public event feed, which sharpens that with commit counts. The feed only keeps about 300
events, so the repo list is what stops quiet projects showing a blank.

If GitHub does not answer, the site falls back to a dated snapshot and the footer says so rather
than presenting stale figures as live.

`GITHUB_TOKEN` is optional. It only raises the rate limit; everything works without one.

## Running it

```
npm install
npm run dev
```

## Notes

- Next.js App Router with Turbopack, React 19, TypeScript, Tailwind v4.
- Not a static export. Server-side reads are what make the numbers real on Vercel.
- The contact form posts to FormSubmit. No database.
- `prefers-reduced-motion` is respected throughout.
- Pushing to `main` does not deploy. Run `npx vercel --prod` from the folder linked to the
  `aki-portfolio` project on Vercel.
