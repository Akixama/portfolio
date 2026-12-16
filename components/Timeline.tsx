"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { MONTHS } from "@/lib/story";
import { bySlug } from "@/lib/projects";

/**
 * The hero: six months you can move through.
 *
 * An axis from June to December with a node on every month that shipped something. On load a
 * playhead sweeps the whole way once, at speed, and the artwork behind the headline changes as
 * it passes each month. After that it belongs to the visitor: hover it, drag it, or arrow-key
 * it, and the month, the caption and the picture follow.
 *
 * It is the one object on this site that no other portfolio could have, because it is made of
 * his own dates. Reduced motion skips the sweep and lands on December, still fully steerable.
 */

const SWEEP_MS = 3400;
const HOLD_MS = 420;

/** Every project that has artwork, in month order, so the backdrop can cross-fade. */
const SHOTS = MONTHS.map((m) => {
  const p = m.slugs.map(bySlug).find((x) => x?.art);
  return p?.art ? { key: m.key, art: p.art, name: p.name } : null;
});

export function Timeline() {
  const last = MONTHS.length - 1;
  const [i, setI] = useState(0);
  const [live, setLive] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const swept = useRef(false);

  // The opening sweep. It runs once, it is skippable by touching the rail, and it exists to
  // show that the axis is a thing you can move before anyone thinks to try.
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
      // Ease out, so it arrives at December rather than slamming into it.
      const e = 1 - Math.pow(1 - t, 2.4);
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

  return (
    <>
      <div className="tl-art" aria-hidden="true">
        {SHOTS.map((s, k) =>
          s ? (
            <div
              key={s.key}
              className={`tl-shot${k === i ? " on" : ""}${k < i ? " past" : ""}`}
              style={{ zIndex: k }}
            >
              <Image
                src={s.art.src}
                alt=""
                fill
                sizes="100vw"
                priority={k === SHOTS.length - 1}
                style={{
                  objectFit: s.art.fit === "logo" ? "contain" : "cover",
                  objectPosition: s.art.position ?? "center",
                }}
              />
            </div>
          ) : null,
        )}
      </div>
      <div className="tl-scrim" aria-hidden="true" />

      <div className={`tl${live ? " tl-live" : ""}`}>
        <div className="tl-cap" key={m.key}>
          <span className="tl-cap-m mono">{m.label}</span>
          <span className="tl-cap-t">{m.title}</span>
        </div>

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

        <p className="tl-note" key={`${m.key}-n`}>
          {m.note}
        </p>
      </div>
    </>
  );
}
