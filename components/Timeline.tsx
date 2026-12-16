"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MONTHS } from "@/lib/story";
import { bySlug } from "@/lib/projects";

/**
 * The hero's right-hand half, and the axis under both halves.
 *
 * The month is the state. A panel shows what that month was and the work that went out in it,
 * with the artwork sharp and framed rather than blurred behind the headline, and the axis
 * below runs June to December with a node on every month that shipped. On load a playhead
 * sweeps the whole way once, so the thing announces itself as movable; after that it answers
 * to hover, drag and the arrow keys.
 *
 * Reduced motion skips the sweep and lands on December, still fully steerable.
 */

const SWEEP_MS = 3200;
const HOLD_MS = 520;

/** The artwork for each month, picked once: the first project that shipped then and has any. */
const SHOTS = MONTHS.map((m) => {
  const p = m.slugs.map(bySlug).find((x) => x?.art);
  return p?.art ?? null;
});

export function Timeline() {
  const last = MONTHS.length - 1;
  const [i, setI] = useState(0);
  const [live, setLive] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const swept = useRef(false);

  useEffect(() => {
    if (swept.current) return;
    swept.current = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setI(last);
      setLive(true);
      return;
    }

    let raf = 0;
    const start = performance.now() + HOLD_MS;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / SWEEP_MS));
      const e = 1 - Math.pow(1 - t, 2.4); // ease out, so it arrives rather than slams
      setI(Math.round(e * last));
      if (t < 1) raf = requestAnimationFrame(tick);
      else setLive(true);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [last]);

  const fromClientX = useCallback(
    (x: number) => {
      const r = railRef.current?.getBoundingClientRect();
      if (!r || r.width === 0) return;
      const t = Math.min(1, Math.max(0, (x - r.left) / r.width));
      setI(Math.round(t * last));
      setLive(true);
    },
    [last],
  );

  useEffect(() => {
    const move = (e: PointerEvent) => dragging.current && fromClientX(e.clientX);
    const up = () => (dragging.current = false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [fromClientX]);

  const m = MONTHS[i];
  const pct = (i / last) * 100;
  const ships = m.slugs.map(bySlug).filter((p) => p !== undefined);

  return (
    <>
      <aside className="tl-panel">
        <div className="tl-panel-art">
          {SHOTS.map((art, k) =>
            art ? (
              <div className={`tl-shot${k === i ? " on" : ""}`} key={MONTHS[k].key}>
                <Image
                  src={art.src}
                  alt=""
                  fill
                  sizes="(max-width: 1040px) 100vw, 460px"
                  priority={k === SHOTS.length - 1}
                  style={{
                    objectFit: art.fit === "logo" ? "contain" : "cover",
                    objectPosition: art.position ?? "center",
                    padding: art.fit === "logo" ? "14%" : undefined,
                  }}
                />
              </div>
            ) : null,
          )}
          {/* A month that shipped nothing still gets a picture: its own name, held quietly. */}
          <div className={`tl-quiet${SHOTS[i] ? "" : " on"}`} aria-hidden="true">
            {m.short}
          </div>
        </div>

        <div className="tl-panel-body">
          <div className="tl-panel-m mono">{m.label}</div>
          <h2 className="tl-panel-t" key={m.key}>
            {m.title}
          </h2>
          <p className="tl-panel-n" key={`${m.key}-n`}>
            {m.note}
          </p>
          {ships.length > 0 && (
            <div className="tl-panel-ships">
              {ships.map((p) => (
                <Link className="arc-ship" href={`/work/${p!.slug}`} key={p!.slug}>
                  {p!.name}
                  <svg width="11" height="11" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path d="M2 7h9M7.5 3.5 11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              ))}
            </div>
          )}
        </div>
      </aside>

      <div className={`tl${live ? " tl-live" : ""}`}>
        <div
          className="tl-rail"
          ref={railRef}
          role="slider"
          tabIndex={0}
          aria-label="Six months of work, June to December 2026"
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={i}
          aria-valuetext={`${m.label}, ${m.title}`}
          onPointerDown={(e) => {
            dragging.current = true;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            fromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse" && !dragging.current) fromClientX(e.clientX);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
              setI((v) => Math.max(0, v - 1));
              setLive(true);
            }
            if (e.key === "ArrowRight" || e.key === "ArrowUp") {
              setI((v) => Math.min(last, v + 1));
              setLive(true);
            }
          }}
        >
          <span className="tl-line" />
          <span className="tl-fill" style={{ width: `${pct}%` }} />

          {MONTHS.map((x, k) => (
            <span
              key={x.key}
              className={`tl-node${k <= i ? " done" : ""}${k === i ? " now" : ""}${
                x.slugs.length ? " ship" : ""
              }`}
              style={{ left: `${(k / last) * 100}%` }}
            >
              <span className="tl-dot" />
              <span className="tl-m mono">{x.short}</span>
            </span>
          ))}

          <span className="tl-head" style={{ left: `${pct}%` }} />
        </div>
      </div>
    </>
  );
}
