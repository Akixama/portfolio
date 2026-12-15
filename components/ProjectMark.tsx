/**
 * Every project's picture is its own ship line: strands fanning in from the left, meeting at
 * one point, then running out as a single line. The number of strands, how wide they fan, where
 * they meet and how bright the line is are all derived from the project's slug, so each mark is
 * different, the same mark every time, and unmistakably from this site.
 *
 * Rendered as SVG on the server. No blank circles anywhere.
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
  w = 400,
  h = 148,
  dim = false,
}: {
  slug: string;
  w?: number;
  h?: number;
  dim?: boolean;
}) {
  const rnd = seed(slug);
  const strands = 8 + Math.floor(rnd() * 11);
  const fx = w * (0.52 + rnd() * 0.2);
  const fy = h * (0.52 + rnd() * 0.16);
  const spread = h * (0.62 + rnd() * 0.46);
  const lift = 0.14 + rnd() * 0.3;
  const o = dim ? 0.45 : 1;

  const paths: string[] = [];
  for (let k = 0; k < strands; k++) {
    const y0 = fy - spread / 2 + (spread * k) / Math.max(1, strands - 1);
    const c1x = w * (0.1 + lift * 0.4);
    const c2x = fx - w * 0.2;
    paths.push(`M${-w * 0.04} ${y0.toFixed(1)} C${c1x.toFixed(1)} ${y0.toFixed(1)}, ${c2x.toFixed(1)} ${fy.toFixed(1)}, ${fx.toFixed(1)} ${fy.toFixed(1)}`);
  }

  const gid = `g-${slug}`;
  const lid = `l-${slug}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <radialGradient id={gid} cx={`${(fx / w) * 100}%`} cy={`${(fy / h) * 100}%`} r="62%">
          <stop offset="0%" stopColor="rgba(154,168,255,0.26)" />
          <stop offset="55%" stopColor="rgba(154,168,255,0.05)" />
          <stop offset="100%" stopColor="rgba(154,168,255,0)" />
        </radialGradient>
        <linearGradient id={lid} x1={fx} y1="0" x2={w} y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgba(226,231,255,0.6)" />
          <stop offset="100%" stopColor="rgba(226,231,255,0.06)" />
        </linearGradient>
      </defs>

      <rect width={w} height={h} fill="var(--ink)" />
      <rect width={w} height={h} fill={`url(#${gid})`} opacity={o} />

      <g opacity={o}>
        {paths.map((d, i) => (
          <path
            key={i}
            d={d}
            fill="none"
            stroke="rgba(154,168,255,0.2)"
            strokeWidth="0.9"
          />
        ))}
        <path
          d={`M${fx.toFixed(1)} ${fy.toFixed(1)}H${w}`}
          stroke="rgba(154,168,255,0.16)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d={`M${fx.toFixed(1)} ${fy.toFixed(1)}H${w}`}
          stroke={`url(#${lid})`}
          strokeWidth="1.3"
        />
        <circle cx={fx} cy={fy} r="3.2" fill="rgba(235,238,255,0.9)" />
        <circle cx={fx} cy={fy} r="9" fill="rgba(154,168,255,0.18)" />
      </g>
    </svg>
  );
}
