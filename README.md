# Portfolio

The site at [aki-portfolio-kappa.vercel.app](https://aki-portfolio-kappa.vercel.app).

Ten products, most of them live. Near-black ground, bone type, and no accent colour of its own:
the only colour on the page comes from each project's own artwork.

## The hero is the work

Five columns of real product artwork drift past behind the headline, two going up and three
going down, each at its own speed so they never line up twice. Each column holds its tiles twice
over, so the loop closes without a seam. An elliptical scrim sits over it, dense behind the words
and thin at the corners, which is what keeps the headline clean while the work stays plainly
visible. No canvas, no generated graphics.

A project with no artwork of its own gets a typographic mark instead: its name set very large in
bone at low opacity, cropped by the frame, over a field of hairlines. How many lines and where
the name sits are seeded from the slug, so each one differs and each one is stable. A logo that
carries a pale background of its own, like the church's, sits on a small plate so the light reads
as a card rather than a hole in the page.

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
