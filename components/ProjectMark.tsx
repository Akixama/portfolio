import { bySlug } from "@/lib/projects";

/**
 * The picture for a project with no artwork of its own.
 *
 * Its own name, set very large in bone at low opacity, cropped by the frame, over a field of
 * hairlines. Everything about it (how many lines, where the name sits, how far it runs off the
 * edge) comes from the slug, so each one is different and each one is the same every time.
 * Typographic rather than decorative, which is the rest of the site too.
 */

function seed(s: string): () => number {
  let x = 2166136261;
  for (let i = 0; i < s.length; i++) {
    x ^= s.charCodeAt(i);
    x = Math.imul(x, 16777619);
  }
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return ((x >>> 0) % 100000) / 100000;
  };
}

export function ProjectMark({
  slug,
  label,
  w = 420,
  h = 156,
}: {
  slug: string;
  label?: string;
  w?: number;
  h?: number;
}) {
  const rnd = seed(slug);
  const lines = 9 + Math.floor(rnd() * 7);
  const tilt = -0.34 + rnd() * 0.68;
  const tx = w * (-0.06 + rnd() * 0.16);
  const ty = h * (0.74 + rnd() * 0.1);
  const gid = `m-${slug}`;
  const text = (label ?? slug).toUpperCase();

  const paths: string[] = [];
  for (let k = 0; k < lines; k++) {
    const t = k / Math.max(1, lines - 1);
    const y = h * (0.06 + 0.88 * t);
    const dy = tilt * h * 0.2 * (t - 0.5);
    paths.push(`M0 ${(y - dy).toFixed(1)}H${w}`);
  }

  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.6)" />
        </linearGradient>
      </defs>

      <rect width={w} height={h} fill={bySlug(slug)?.color ?? "var(--text)"} />

      {paths.map((d, i) => (
        <path key={i} d={d} stroke="rgba(255,255,255,0.22)" strokeWidth="0.9" fill="none" />
      ))}

      <text
        x={tx}
        y={ty}
        fill={`url(#${gid})`}
        fontFamily="var(--font-bricolage), sans-serif"
        fontSize={h * 0.74}
        fontWeight="600"
        letterSpacing={-h * 0.038}
      >
        {text}
      </text>
    </svg>
  );
}
