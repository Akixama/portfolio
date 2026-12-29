let current = "";

/**
 * Turn the whole page towards one product's colour, or back to plain with "". The colour is set
 * straight on the root: going through a CSS variable restyles every element on the page, which
 * is far too slow to do on every hover.
 */
export function setGround(c: string) {
  current = c;
  const root = document.documentElement;
  root.style.backgroundColor =
    c && root.dataset.theme === "dark" ? `color-mix(in oklab, ${c} 30%, #12110f)` : c;
}

/** Call after the theme changes, so a colour that is showing is mixed for the new one. */
export const regroundForTheme = () => setGround(current);
