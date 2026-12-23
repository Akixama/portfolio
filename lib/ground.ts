/** Turn the whole page towards one product's colour, or back to plain with "". */
export function setGround(c: string) {
  const s = document.documentElement.style;
  if (c) {
    s.setProperty("--ground", c);
    s.setProperty("--ground-dark", `color-mix(in oklab, ${c} 30%, #12110f)`);
  } else {
    s.removeProperty("--ground");
    s.removeProperty("--ground-dark");
  }
}
