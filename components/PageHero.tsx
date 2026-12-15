import type { ReactNode } from "react";

/**
 * The top of every inner page. No graphic behind it: a mono eyebrow, a big short-sentence
 * title, one line under it, and the page's own numbers or action beside it on wide screens.
 * The quiet is deliberate, so the work on the page below is the thing you look at.
 */
export function PageHero({
  eyebrow,
  title,
  sub,
  children,
  aside,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="page-hero">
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

/** Big numbers in a row on hairlines, no boxes. */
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
