import Image from "next/image";
import type { Project } from "@/lib/projects";
import { ProjectMark } from "./ProjectMark";

/**
 * A project's picture.
 *
 * Underneath is always its own ship mark, seeded from the slug, so nothing is ever a blank
 * square. On top goes the product's real artwork where it has some: a banner or share image
 * fills the frame edge to edge, a logo or token mark sits centred on the line with a soft
 * halo behind it. Projects with no artwork of their own show the mark alone — still their
 * shape, not a placeholder.
 */
export function ProjectArt({
  p,
  height = 148,
  priority = false,
}: {
  p: Project;
  height?: number;
  priority?: boolean;
}) {
  const dim = p.status === "archived";

  return (
    <span className="art" style={{ height }}>
      <span className="art-mark">
        <ProjectMark slug={p.slug} h={height} dim={dim} />
      </span>

      {p.art?.fit === "cover" && (
        <Image
          className="art-cover"
          src={p.art.src}
          alt=""
          fill
          sizes="(max-width: 760px) 100vw, 420px"
          priority={priority}
          style={{ objectPosition: p.art.position ?? "center" }}
        />
      )}

      {p.art?.fit === "logo" && (
        <span className="art-logo">
          <Image
            src={p.art.src}
            alt=""
            width={Math.round(height * 0.42)}
            height={Math.round(height * 0.42)}
            priority={priority}
          />
        </span>
      )}

      <span className="art-shade" aria-hidden="true" />
    </span>
  );
}
