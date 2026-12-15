import { PROJECTS } from "@/lib/projects";
import { ProjectArt } from "./ProjectArt";

/**
 * The hero is the work.
 *
 * Four columns of the real project artwork drift slowly past behind the headline, two going
 * up and two going down, each at its own speed so they never line up twice. Each column holds
 * its tiles twice over, so the loop closes without a seam. A scrim sits over the lot, which is
 * what keeps the headline readable whatever happens to be passing behind it.
 */
export function HeroWall() {
  const cols = 5;
  const columns: (typeof PROJECTS)[] = Array.from({ length: cols }, () => []);
  PROJECTS.forEach((p, i) => columns[i % cols].push(p));

  return (
    <>
      <div className="wall" aria-hidden="true">
        {columns.map((col, c) => (
          <div className={`wall-col wall-col-${c}`} key={c}>
            {[...col, ...col].map((p, i) => (
              <div className="wall-tile" key={`${p.slug}-${i}`}>
                <ProjectArt p={p} height={168} sizes="240px" priority={c < 2 && i === 0} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="hero-scrim" aria-hidden="true" />
    </>
  );
}
