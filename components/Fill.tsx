"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Text that inks itself in, a word at a time, as it is scrolled through. */
export function Fill({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const words: HTMLSpanElement[] = [];
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walk.nextNode()) nodes.push(walk.currentNode as Text);
    const undo = nodes.map((n) => {
      const box = document.createElement("span");
      n.data.split(/(\s+)/).forEach((w) => {
        if (!w.trim()) return box.append(w);
        const s = document.createElement("span");
        s.className = "fw";
        s.textContent = w;
        words.push(s);
        box.append(s);
      });
      n.replaceWith(box);
      return () => box.replaceWith(n);
    });

    let raf = 0;
    const draw = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = (innerHeight * 0.86 - r.top) / (r.height + innerHeight * 0.34);
      const n = p * words.length;
      words.forEach((w, i) => {
        w.style.opacity = String(Math.min(1, Math.max(0.14, n - i)));
      });
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    draw();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
      cancelAnimationFrame(raf);
      undo.forEach((u) => u());
    };
  }, []);

  return (
    <p className="fill" ref={ref}>
      {children}
    </p>
  );
}
