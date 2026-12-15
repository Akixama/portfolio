"use client";

import { useEffect, useRef } from "react";
import type { Push } from "@/lib/github";

/**
 * The hero object: the ship line.
 *
 * One strand per project, fanned out on the left, curving in to meet at a single point, which
 * then runs out to the right as one bright line. That is the shape of the work: separate things
 * built in parallel, all of it going out as one body of shipped software.
 *
 * The strands fire on real pushes read from GitHub, oldest first, so what you watch is this
 * year's actual ship history playing down the line rather than invented sparkle. Strands with
 * more pushes behind them sit brighter. The pointer brightens whatever is near it.
 */

export type Strand = { slug: string; weight: number; live: boolean };

export function ShipLine({
  strands,
  pushes,
  variant = "hero",
}: {
  strands: Strand[];
  pushes: Push[];
  variant?: "hero" | "header";
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const parent = cv.parentElement;
    if (!parent) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    const header = variant === "header";

    // One soft glow, drawn once and stamped wherever a pulse is.
    const sprite = document.createElement("canvas");
    const S = 64;
    sprite.width = sprite.height = S;
    const sg = sprite.getContext("2d")!;
    const g = sg.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    g.addColorStop(0, "rgba(235,238,255,1)");
    g.addColorStop(0.12, "rgba(188,197,255,0.92)");
    g.addColorStop(0.4, "rgba(154,168,255,0.26)");
    g.addColorStop(1, "rgba(154,168,255,0)");
    sg.fillStyle = g;
    sg.fillRect(0, 0, S, S);

    const n = Math.max(1, strands.length);
    const maxWeight = Math.max(1, ...strands.map((s) => s.weight));

    const resize = () => {
      const r = parent.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      cv.width = Math.max(1, Math.round(w * dpr));
      cv.height = Math.max(1, Math.round(h * dpr));
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    // Where the strands meet. The home hero meets in the middle, under the headline;
    // page heroes meet on the right so the left side stays calm for the title.
    const focal = () =>
      header
        ? { x: w < 640 ? w * 0.72 : w * 0.78, y: h * 0.9 }
        : { x: w < 640 ? w * 0.54 : w * 0.5, y: h * (w < 640 ? 0.86 : 0.82) };

    // Strand k: a cubic from the left edge into the meeting point.
    const point = (k: number, t: number) => {
      const f = focal();
      const spread = h * (header ? 0.92 : 0.78);
      const y0 = f.y - spread * 0.62 + (spread * k) / Math.max(1, n - 1);
      const x0 = header ? w * 0.3 : -w * 0.05;
      const c1x = header ? w * 0.5 : w * 0.2;
      const c2x = f.x - w * 0.17;
      const u = 1 - t;
      return {
        x: u * u * u * x0 + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * f.x,
        y: u * u * u * y0 + 3 * u * u * t * y0 + 3 * u * t * t * f.y + t * t * t * f.y,
      };
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // The pointer brightens the strand nearest to it.
    let mouse = { x: -9999, y: -9999 };
    const onMove = (e: PointerEvent) => {
      const r = parent.getBoundingClientRect();
      mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onLeave = () => {
      mouse = { x: -9999, y: -9999 };
    };
    parent.addEventListener("pointermove", onMove);
    parent.addEventListener("pointerleave", onLeave);

    // Map each real push onto the strand of the project it belongs to. Pushes to repos that
    // are not on the board still count: they land on the strand nearest their name's hash,
    // because they were still work that went out.
    const indexOf = new Map(strands.map((s, i) => [s.slug, i]));
    const hash = (s: string) => {
      let x = 0;
      for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) >>> 0;
      return x;
    };
    const ordered = [...pushes].sort((a, b) => a.at.localeCompare(b.at));
    const script = ordered.map((p) => ({
      beam: p.slug != null && indexOf.has(p.slug) ? indexOf.get(p.slug)! : hash(p.repo) % n,
      commits: Math.min(6, Math.max(1, p.commits)),
    }));

    type Pulse = { beam: number; t0: number; dur: number };
    let pulses: Pulse[] = [];
    let merged: { t0: number }[] = [];

    // The replay: the ship history runs down the line, then rests and runs again.
    const STEP = 190;
    const REST = 3400;
    const cycle = Math.max(1, script.length) * STEP + REST;
    let cursor = -1;
    const start = performance.now();

    let raf = 0;

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const f = focal();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      cv.style.opacity = header ? "0.62" : "1";

      // The glow where everything meets.
      const hg = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, Math.max(w, h) * 0.55);
      hg.addColorStop(0, "rgba(154,168,255,0.15)");
      hg.addColorStop(0.35, "rgba(154,168,255,0.045)");
      hg.addColorStop(1, "rgba(154,168,255,0)");
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = 1;

      // Strands. Weight (real pushes behind the project) sets the base brightness,
      // and the pointer lifts whatever it is near.
      for (let k = 0; k < n; k++) {
        const s = strands[k];
        const base = 0.09 + 0.13 * (s ? s.weight / maxWeight : 0.2);
        const mid = point(k, 0.55);
        const d = Math.hypot(mid.x - mouse.x, mid.y - mouse.y);
        const near = Math.max(0, 1 - d / 170);
        ctx.strokeStyle = `rgba(154,168,255,${(base + near * 0.3).toFixed(3)})`;
        ctx.beginPath();
        for (let i = 0; i <= 36; i++) {
          const p = point(k, i / 36);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }

      // The merged line out to the right: everything that shipped, as one line.
      const soft = ctx.createLinearGradient(f.x, 0, w, 0);
      soft.addColorStop(0, "rgba(154,168,255,0.2)");
      soft.addColorStop(1, "rgba(154,168,255,0.02)");
      ctx.strokeStyle = soft;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y);
      ctx.lineTo(w + 10, f.y);
      ctx.stroke();

      const core = ctx.createLinearGradient(f.x, 0, w, 0);
      core.addColorStop(0, "rgba(226,231,255,0.55)");
      core.addColorStop(1, "rgba(226,231,255,0.1)");
      ctx.strokeStyle = core;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y);
      ctx.lineTo(w + 10, f.y);
      ctx.stroke();

      if (!reduce && script.length) {
        // Release the next push in the replay.
        const elapsed = (now - start) % cycle;
        const want = Math.min(script.length - 1, Math.floor(elapsed / STEP));
        if (elapsed < script.length * STEP && want !== cursor) {
          // Stepping forward: fire every push we passed, so a slow frame drops nothing.
          for (let i = cursor + 1; i <= want; i++) {
            const step = script[i];
            for (let c = 0; c < step.commits; c++) {
              pulses.push({ beam: step.beam, t0: now + c * 46, dur: 760 });
            }
            merged.push({ t0: now + 300 });
          }
          cursor = want;
        }
        if (elapsed >= script.length * STEP) cursor = -1;

        pulses = pulses.filter((p) => now - p.t0 < p.dur);
        for (const p of pulses) {
          if (now < p.t0) continue;
          const t = Math.min(1, (now - p.t0) / p.dur);
          const e = t * t * (3 - 2 * t);
          for (let tr = 0; tr < 5; tr++) {
            const tt = Math.max(0, e - tr * 0.028);
            const q = point(p.beam, tt);
            ctx.globalAlpha = (1 - tr / 5) * (0.3 + 0.7 * e);
            const size = (tr === 0 ? 20 : 13) * (0.6 + 0.4 * e);
            ctx.drawImage(sprite, q.x - size / 2, q.y - size / 2, size, size);
          }
        }

        const RUN = 1500;
        merged = merged.filter((m) => now - m.t0 < RUN);
        for (const m of merged) {
          if (now < m.t0) continue;
          const t = (now - m.t0) / RUN;
          const x = f.x + (w - f.x + 20) * t;
          ctx.globalAlpha = 1 - t * 0.72;
          ctx.drawImage(sprite, x - 13, f.y - 13, 26, 26);
        }

        ctx.globalAlpha = merged.length ? 1 : 0.52;
        ctx.drawImage(sprite, f.x - 32, f.y - 32, 64, 64);
        ctx.globalAlpha = 1;
      } else {
        // Reduced motion, or nothing to replay: the meeting point still burns, still.
        ctx.globalAlpha = 0.6;
        ctx.drawImage(sprite, f.x - 30, f.y - 30, 60, 60);
        ctx.globalAlpha = 1;
      }

      ctx.globalCompositeOperation = "source-over";
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      parent.removeEventListener("pointermove", onMove);
      parent.removeEventListener("pointerleave", onLeave);
    };
  }, [strands, pushes, variant]);

  return <canvas ref={canvas} className="shipline" aria-hidden="true" />;
}
