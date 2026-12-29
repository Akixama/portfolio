import type { Project } from "./projects";
import { monthLabel } from "./format";

/**
 * What is printed on the books on the home page: spine, cover, and the two inside pages. Plain
 * canvas drawing, so it looks the same whichever way the book itself is being drawn. Anything
 * with a picture in it draws once without, then calls `done` again when the picture is in.
 */

type C = CanvasRenderingContext2D;
type Done = () => void;

/** The cover and the inside page use the same picture, so it is only fetched and unpacked once. */
const pictures = new Map<string, HTMLImageElement>();

const PAPER = "#f7f2e6";
const INK = "#1b1916";
const SOFT = "#5d564b";

function type(c: C, weight: number, size: number, family: string, track = -0.03) {
  c.font = `${weight} ${size}px ${family}`;
  c.letterSpacing = `${(size * track).toFixed(1)}px`;
}

/** Wrapped text; returns the baseline after the last line. */
function para(c: C, text: string, x: number, y: number, max: number, lead: number): number {
  let line = "";
  for (const w of text.split(" ")) {
    const next = line ? `${line} ${w}` : w;
    if (line && c.measureText(next).width > max) {
      c.fillText(line, x, y);
      y += lead;
      line = w;
    } else line = next;
  }
  c.fillText(line, x, y);
  return y + lead;
}

/** The largest size at which every word of a name fits the measure. */
function fit(c: C, name: string, max: number, size: number, family: string): number {
  type(c, 800, size, family, -0.05);
  const widest = Math.max(...name.split(" ").map((w) => c.measureText(w).width));
  return Math.min(size, (size * max) / widest);
}

function picture(c: C, p: Project, x: number, y: number, w: number, h: number, r: number, family: string, done: Done) {
  const box = () => {
    c.save();
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.clip();
  };
  box();
  c.fillStyle = p.color;
  c.fillRect(x, y, w, h);
  if (!p.art) {
    c.fillStyle = p.on;
    c.textAlign = "center";
    const s = fit(c, p.name, w * 0.8, h * 0.5, family);
    type(c, 800, s, family, -0.05);
    c.fillText(p.name, x + w / 2, y + h / 2 + s * 0.33);
    c.textAlign = "left";
  }
  c.restore();
  if (!p.art) return done();

  const known = pictures.get(p.art.src);
  const img = known ?? new Image();
  const paint = () => {
    const iw = img.naturalWidth || 512;
    const ih = img.naturalHeight || 512;
    const cover = p.art!.fit === "cover";
    const k = cover ? Math.max(w / iw, h / ih) : Math.min(w / iw, h / ih) * 0.72;
    const left = cover && p.art!.position?.startsWith("left");
    box();
    c.drawImage(img, left ? x : x + (w - iw * k) / 2, cover ? y : y + (h - ih * k) / 2, iw * k, ih * k);
    c.restore();
    done();
  };
  if (known?.complete && known.naturalWidth) return paint();
  if (!known) {
    img.src = p.art.src;
    pictures.set(p.art.src, img);
  }
  // Unpacked off to the side first, so drawing it does not hold up a frame.
  img.decode().then(paint, done);
}

export function drawSpine(c: C, w: number, h: number, p: Project, family: string, done: Done) {
  c.fillStyle = p.color;
  c.fillRect(0, 0, w, h);
  c.fillStyle = p.on;
  c.textBaseline = "middle";
  type(c, 800, h * 0.68, family, -0.038);
  c.fillText(p.name, h * 0.3, h * 0.54);
  done();
}

export function drawCover(c: C, w: number, h: number, p: Project, family: string, done: Done) {
  const m = w * 0.09;
  c.fillStyle = p.color;
  c.fillRect(0, 0, w, h);
  c.fillStyle = p.on;
  const s = fit(c, p.name, w - m * 2, w * 0.22, family);
  type(c, 800, s, family, -0.05);
  let y = m + s * 0.8;
  for (const word of p.name.split(" ")) {
    c.fillText(word, m, y);
    y += s * 0.92;
  }
  type(c, 600, w * 0.05, family, -0.01);
  c.fillText("Aki", m, h - m);
  c.textAlign = "right";
  c.fillText(monthLabel(p.shipped), w - m, h - m);
  c.textAlign = "left";
  picture(c, p, m, h * 0.42, w - m * 2, h * 0.42, w * 0.02, family, done);
}

function sheet(c: C, w: number, h: number, gutterLeft: boolean) {
  c.fillStyle = PAPER;
  c.fillRect(0, 0, w, h);
  // The page curves away into the fold.
  const g = c.createLinearGradient(gutterLeft ? 0 : w, 0, gutterLeft ? w * 0.16 : w * 0.84, 0);
  g.addColorStop(0, "rgba(70, 52, 24, 0.3)");
  g.addColorStop(0.35, "rgba(70, 52, 24, 0.09)");
  g.addColorStop(1, "rgba(70, 52, 24, 0)");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

/** Left page: what it is. */
export function drawFacts(c: C, w: number, h: number, p: Project, family: string, done: Done) {
  const m = w * 0.1;
  sheet(c, w, h, false);
  c.fillStyle = INK;
  const s = fit(c, p.name, w - m * 2.2, w * 0.2, family);
  type(c, 800, s, family, -0.05);
  let y = m + s * 0.8;
  for (const word of p.name.split(" ")) {
    c.fillText(word, m, y);
    y += s * 0.94;
  }
  type(c, 600, w * 0.066, family, -0.02);
  y = para(c, p.line, m, y + w * 0.05, w - m * 2.2, w * 0.084);

  c.fillStyle = SOFT;
  type(c, 450, w * 0.045, family, -0.005);
  y += w * 0.05;
  for (const d of p.does) y = para(c, d, m, y, w - m * 2.2, w * 0.063) + w * 0.03;

  type(c, 600, w * 0.042, family, 0);
  c.fillStyle = INK;
  c.fillText(monthLabel(p.shipped), m, h - m);
  done();
}

/** Right page: what it looks like, and what it is made of. */
export function drawPicture(c: C, w: number, h: number, p: Project, family: string, done: Done) {
  const m = w * 0.1;
  const x = m * 1.2;
  const pw = w - m * 2.2;
  sheet(c, w, h, true);
  const ph = h * 0.56;
  c.fillStyle = INK;
  type(c, 700, w * 0.05, family, -0.01);
  let y = m + ph + w * 0.12;
  c.fillText("Built with", x, y);
  c.fillStyle = SOFT;
  type(c, 450, w * 0.05, family, -0.005);
  y = para(c, p.stack.join(", "), x, y + w * 0.075, pw, w * 0.068);
  if (!p.url) {
    c.fillStyle = INK;
    para(c, "Offline right now.", x, y + w * 0.04, pw, w * 0.068);
  }
  picture(c, p, x, m, pw, ph, w * 0.015, family, done);
}
