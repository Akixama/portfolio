"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { MONTHS } from "@/lib/story";
import { bySlug } from "@/lib/projects";

/**
 * The six months, told at full size.
 *
 * The section is seven screens tall and its stage is pinned to the viewport, so scrolling does
 * not move the page past the content: it scrubs through it. Each month is a chapter stacked on
 * the same stage, and scroll position drives a single float, `f`, that runs 0 to N-1. Every
 * chapter reads its own distance from `f` to decide its opacity, drift and artwork scale, so
 * neighbours cross-fade and the axis at the foot advances in step.
 *
 * All of that is written straight to the DOM inside one requestAnimationFrame, not through
 * React state: at sixty frames a second, re-rendering seven chapters per frame would stutter.
 *
 * Under reduced motion the effect is not started at all and the CSS un-pins the stage, leaving
 * the same markup as seven readable blocks in a row.
 */

const N = MONTHS.length;

/** Fully opaque while within HOLD of its slot, gone past FADE. */
const HOLD = 0.38;
const FADE = 0.62;

/** How far a chapter travels across its slot. Wide enough that at the halfway point, where
 *  both neighbours sit at half opacity, the outgoing headline has cleared the incoming one. */
const DRIFT = 280;

/** "June 2026" reads better at 20vw than "Jun" does. */
const BIG = MONTHS.map((m) => m.label.split(" ")[0].toUpperCase());

export function Chapters() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const chRefs = useRef<(HTMLDivElement | null)[]>([]);
  const artRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nodeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const fillRef = useRef<HTMLSpanElement>(null);
  const headRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const stage = wrapRef.current;
    if (!stage) return;
    stage.dataset.scrub = "on";

    let raf = 0;
    const draw = () => {
      raf = 0;
      const r = stage.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span <= 0 ? 0 : Math.min(1, Math.max(0, -r.top / span));
      const f = p * (N - 1);
      const now = Math.round(f);

      for (let k = 0; k < N; k++) {
        const el = chRefs.current[k];
        if (!el) continue;
        const d = f - k;
        const ad = Math.abs(d);
        // A plateau, not a linear fade: each chapter holds at full strength through the middle
        // of its slot and swaps over a narrow band, so two headlines are only ever on screen
        // together for a moment. At the exact halfway point both sit at 0.5, so the stage never
        // flashes empty between them.
        const a = ad <= HOLD ? 1 : Math.max(0, (FADE - ad) / (FADE - HOLD));
        el.style.opacity = a.toFixed(3);
        el.style.visibility = a <= 0.004 ? "hidden" : "visible";
        el.style.transform = `translate3d(0, ${(-d * DRIFT).toFixed(1)}px, 0)`;
        const art = artRefs.current[k];
        if (art) art.style.transform = `scale(${(1.16 - Math.min(1, ad) * 0.12).toFixed(3)})`;
        const node = nodeRefs.current[k];
        if (node) node.classList.toggle("done", k <= now);
      }

      if (fillRef.current) fillRef.current.style.width = `${(p * 100).toFixed(2)}%`;
      if (headRef.current) headRef.current.style.left = `${(p * 100).toFixed(2)}%`;
      if (countRef.current) countRef.current.textContent = String(now + 1).padStart(2, "0");
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    draw();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="chapters" ref={wrapRef} style={{ height: `${N * 100}vh` }}>
      <div className="ch-stage">
        {MONTHS.map((m, k) => {
          // Plated art is a logo sitting on its own opaque pale card. Blown up behind a
          // chapter that reads as a grey rectangle with hard edges, so those months go
          // without a backdrop and let the month's name carry the screen instead.
          const art = m.slugs.map(bySlug).find((x) => x?.art && !x.art.plate)?.art;
          const ships = m.slugs.map(bySlug).filter((x) => x !== undefined);

          return (
            <div
              className="ch"
              key={m.key}
              ref={(e) => {
                chRefs.current[k] = e;
              }}
            >
              {art && (
                <div
                  className="ch-art"
                  ref={(e) => {
                    artRefs.current[k] = e;
                  }}
                >
                  <Image
                    src={art.src}
                    alt=""
                    fill
                    sizes="100vw"
                    style={{
                      objectFit: art.fit === "logo" ? "contain" : "cover",
                      objectPosition: art.position ?? "center",
                      padding: art.fit === "logo" ? "16%" : undefined,
                    }}
                  />
                </div>
              )}

              <span className="ch-big" aria-hidden="true">
                {BIG[k]}
              </span>

              <div className="wrap ch-in">
                <span className="ch-m mono">{m.label}</span>
                <h3 className="ch-t">{m.title}</h3>
                <p className="ch-n">{m.note}</p>

                {ships.length > 0 ? (
                  <div className="ch-ships">
                    {ships.map((p) => (
                      <Link className="arc-ship" href={`/work/${p!.slug}`} key={p!.slug}>
                        {p!.name}
                        <svg width="11" height="11" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                          <path d="M2 7h9M7.5 3.5 11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <span className="ch-none mono">Shipped nothing</span>
                )}
              </div>
            </div>
          );
        })}

        <div className="wrap ch-foot">
          <span className="ch-count mono">
            <span ref={countRef}>01</span> / {String(N).padStart(2, "0")}
          </span>

          <div className="ch-rail">
            <span className="ch-line" />
            <span className="ch-fill" ref={fillRef} />
            {MONTHS.map((m, k) => (
              <span
                className="ch-node"
                key={m.key}
                ref={(e) => {
                  nodeRefs.current[k] = e;
                }}
                style={{ left: `${(k / (N - 1)) * 100}%` }}
              >
                <span className="ch-dot" />
                <span className="ch-mm mono">{m.short}</span>
              </span>
            ))}
            <span className="ch-head" ref={headRef} />
          </div>
        </div>
      </div>
    </div>
  );
}
