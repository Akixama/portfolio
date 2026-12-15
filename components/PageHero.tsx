import type { ReactNode } from "react";
import { ShipLine, type Strand } from "./ShipLine";
import type { Push } from "@/lib/github";

/**
 * The top of every inner page: the same ship line as the home hero, quieter and met on the
 * right, with a big short-sentence title on the calm left. `aside` sits beside the title on
 * wide screens, and holds the page's main input or numbers.
 */
export function PageHero({
  eyebrow,
  title,
  sub,
  children,
  aside,
  strands,
  pushes,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  strands: Strand[];
  pushes: Push[];
}) {
  return (
    <section className="page-hero">
      <ShipLine variant="header" strands={strands} pushes={pushes} />
      <div className="wrap page-hero-in">
        <div className="page-hero-main">
          {eyebrow && <div className="page-hero-eyebrow">{eyebrow}</div>}
          <h1 className="h-page">{title}</h1>
          {sub && <p className="page-sub">{sub}</p>}
          {children && <div className="page-hero-actions">{children}</div>}
        </div>
        {aside && <div className="page-hero-aside">{aside}</div>}
      </div>
    </section>
  );
}

/** Big numbers in a row on hairlines, no boxes. The same treatment as the home hero. */
export function BigNumbers({
  items,
  align = "left",
}: {
  items: { v: ReactNode; unit?: string; label: ReactNode }[];
  align?: "left" | "center";
}) {
  return (
    <div className={`bignums ${align === "center" ? "bignums-center" : ""}`}>
      {items.map((it, i) => (
        <div key={i}>
          <div className="hn-v">
            {it.v}
            {it.unit && <span className="hn-u">{it.unit}</span>}
          </div>
          <div className="hn-l">{it.label}</div>
        </div>
      ))}
    </div>
  );
}

/** An open section: a bold title on a hairline, then content. No box. */
export function Panel({
  title,
  action,
  children,
  note,
}: {
  title: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  note?: ReactNode;
}) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2 className="panel-title">{title}</h2>
        {action}
      </div>
      <div>{children}</div>
      {note && <div className="panel-note">{note}</div>}
    </section>
  );
}
