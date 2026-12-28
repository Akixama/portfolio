"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { DECK } from "@/lib/projects";
import { monthLabel } from "@/lib/format";
import { setGround } from "@/lib/ground";

/**
 * The work, as the same pile the home page opens on. The stage is pinned and scrolling throws
 * the next card on: it comes up from below spinning and tipped back, straightens, and lands.
 * What was there shrinks a little and settles crooked underneath, and the page turns to the
 * new card's colour.
 *
 * Scroll sets a target and the cards ease towards it, so a mouse wheel's jumps come out as
 * one movement. Everything is written straight to the DOM; React renders this once.
 *
 * Reduced motion, very short screens and no JavaScript all get a plain column of cards.
 */

const N = DECK.length;
/** Share of each step spent resting on the landed card, so there is time to read it. */
const REST = 0.42;
/** Which way each card comes in turning, and how crooked it is left. One per card in DECK. */
const LEAN = [-2.2, 2.6, -1.7, 2.9, -2.5, 1.8, -2.1];

/** Write a style only when it changed: most cards are at rest on any given frame. */
const seen = new WeakMap<HTMLElement, Record<string, string>>();
const put = (el: HTMLElement, k: "transform" | "opacity" | "visibility" | "pointerEvents", v: string) => {
  let m = seen.get(el);
  if (!m) seen.set(el, (m = {}));
  if (m[k] === v) return;
  m[k] = v;
  el.style[k] = v;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out = (t: number) => 1 - Math.pow(1 - t, 3);
/** Slightly past the mark and back, so a card lands rather than stops. */
const land = (t: number) => 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2);

export function Deck() {
  const wrap = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const cards = [...el.querySelectorAll<HTMLElement>(".dk")].map((card) => ({
      card,
      shade: card.querySelector<HTMLElement>(".dk-shade")!,
      words: card.querySelector<HTMLElement>(".dk-words")!,
      pic: card.querySelector<HTMLElement>(".dk-pic")!,
      letters: [...card.querySelectorAll<HTMLElement>(".dk-l")],
    }));

    // No WebGL means the browser is drawing in software: keep the throw, drop what is slow to
    // draw that way (perspective, big soft shadows, a full-page colour fade).
    const probe = document.createElement("canvas").getContext("webgl2");
    const lite = !probe;
    probe?.getExtension("WEBGL_lose_context")?.loseContext();
    document.documentElement.classList.toggle("lite", lite);

    let live = false;
    let cur = -1;
    let raf = 0;
    let last = 0;
    let tint = -1;

    const paint = (f: number) => {
      const vh = innerHeight;
      const land1 = (k: number) => (k === 0 ? 1 : clamp((f - (k - 1) - REST) / (1 - REST)));
      cards.forEach((c, k) => {
        // How far this card has come in, 0 to 1, then how deep it is under newer ones.
        const t = land1(k);
        let under = 0;
        for (let j = k + 1; j < N; j++) under += out(land1(j));
        // Not here yet, or buried past the last visible edge: nothing to draw.
        const gone = t <= 0 || under > 3.6;
        put(c.card, "visibility", gone ? "hidden" : "");
        if (gone) return;

        const e = land(t);
        const away = 1 - e;
        const dir = Math.sign(LEAN[k]);
        const deep = Math.min(under, 3);
        const y = away * vh * 1.12 - deep * vh * 0.021;
        const spin = away * dir * 13 + LEAN[k] * Math.min(under, 1);
        const scale = 1 - away * 0.1 - deep * 0.04;

        put(c.card, "transform", `translate3d(0, ${y.toFixed(1)}px, 0)${lite ? "" : ` rotateX(${(away * -32).toFixed(2)}deg)`} rotateZ(${spin.toFixed(2)}deg) scale(${scale.toFixed(4)})`);
        put(c.card, "pointerEvents", t > 0.6 && under < 0.4 ? "" : "none");
        put(c.shade, "opacity", (Math.min(under, 2) * 0.16).toFixed(2));
        // Once covered, only the card's edge shows, so its contents stop being drawn.
        const inside = under >= 0.98 ? "hidden" : "";
        put(c.pic, "visibility", inside);
        put(c.words, "visibility", inside);
        if (inside) return;

        c.letters.forEach((l, i) => {
          const p = out(clamp((t - 0.38 - i * 0.022) / 0.4));
          put(l, "transform", p === 1 ? "" : `translate(0, ${((1 - p) * 115).toFixed(1)}%) rotate(${((1 - p) * 9).toFixed(1)}deg)`);
        });
        const w = out(clamp((t - 0.5) / 0.5));
        put(c.words, "opacity", w === 1 ? "" : w.toFixed(2));
        put(c.words, "transform", w === 1 ? "" : `translate(0, ${((1 - w) * 46).toFixed(1)}px)`);
        const g = out(clamp((t - 0.25) / 0.75));
        put(c.pic, "transform", g === 1 ? "" : `translate(0, ${((1 - g) * 34).toFixed(1)}%)`);
      });
    };

    const target = () => {
      const r = el.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight));
      return p * (N - 1 + REST);
    };

    const colour = (f: number) => {
      const r = el.getBoundingClientRect();
      const here = r.top < innerHeight * 0.45 && r.bottom > innerHeight * 0.55;
      const k = here ? clamp(Math.floor(f + 1 - (REST + (1 - REST) * 0.5)), 0, N - 1) : -1;
      if (k === tint) return;
      tint = k;
      setGround(k < 0 ? "" : DECK[k].ground);
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const to = target();
      cur += (to - cur) * (1 - Math.exp(-dt * 9));
      if (Math.abs(to - cur) < 0.0008) cur = to;
      paint(cur);
      colour(cur);
      raf = cur === to ? 0 : requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!live || raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const setup = () => {
      const want = !calm.matches && innerHeight >= 520;
      if (want !== live) {
        live = want;
        el.classList.toggle("deck-live", live);
        if (!live) {
          cancelAnimationFrame(raf);
          raf = 0;
          for (const c of cards)
            for (const n of [c.card, c.shade, c.words, c.pic, ...c.letters])
              for (const k of ["transform", "opacity", "visibility", "pointerEvents"] as const) put(n, k, "");
          if (tint >= 0) setGround("");
          tint = -1;
        } else cur = target();
      }
      wake();
    };

    // Tabbing to a link in a card that has not landed yet brings that card in.
    const focus = (e: FocusEvent) => {
      if (!live) return;
      const k = cards.findIndex((c) => c.card.contains(e.target as Node));
      if (k < 0 || !(e.target as HTMLElement).matches(":focus-visible")) return;
      const top = el.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + ((k + REST * 0.4) / (N - 1 + REST)) * (el.offsetHeight - innerHeight) });
    };

    setup();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", setup);
    calm.addEventListener("change", setup);
    el.addEventListener("focusin", focus);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", wake);
      removeEventListener("resize", setup);
      calm.removeEventListener("change", setup);
      el.removeEventListener("focusin", focus);
      if (tint >= 0) setGround("");
    };
  }, []);

  return (
    <section className="deck" ref={wrap} aria-label="Selected work" style={{ "--n": N } as React.CSSProperties}>
      <div className="deck-stage">
        {DECK.map((p) => (
          <article className="dk" key={p.slug} style={{ background: p.color, color: p.on }}>
            <header className="dk-top">
              <h2 aria-label={p.name}>
                {p.name.split(" ").map((w, i) => (
                  <span className="dk-w" key={i} aria-hidden="true">
                    {[...w].map((l, j) => (
                      <span className="dk-l" key={j}>
                        {l}
                      </span>
                    ))}
                  </span>
                ))}
              </h2>
              <span>{monthLabel(p.shipped)}</span>
            </header>
            <div className="dk-body">
              <div className="dk-words">
                <p>{p.line}</p>
                <div className="dk-links">
                  {p.url && (
                    <a href={p.url} target="_blank" rel="noopener" className="dk-btn" style={{ background: p.on, color: p.color }}>
                      Open {p.name}
                    </a>
                  )}
                  <Link href={`/work/${p.slug}`} className="go">
                    How it works
                  </Link>
                </div>
              </div>
              <Link href={`/work/${p.slug}`} className="dk-pic" tabIndex={-1} aria-hidden="true">
                <Image src={p.art!.src} alt="" fill loading="eager" sizes="(max-width: 860px) 170vw, 62vw" style={{ objectPosition: p.art!.position }} />
              </Link>
            </div>
            <div className="dk-shade" aria-hidden="true" />
          </article>
        ))}
      </div>
    </section>
  );
}
