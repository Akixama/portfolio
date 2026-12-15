import Image from "next/image";
import type { Project } from "@/lib/projects";
import { ProjectMark } from "./ProjectMark";

/**
 * A project's picture.
 *
 * Where the product has artwork of its own, that is what you see: a banner or share image
 * fills the frame, a logo or token mark sits contained and centred so a wide one and a tall
 * one both land right. Everything else falls back to a mark drawn from the slug, which is
 * still that project's own shape rather than an empty box.
 */
export function ProjectArt({
  p,
  height = 156,
  priority = false,
  sizes = "(max-width: 760px) 100vw, 420px",
  fill = false,
}: {
  p: Project;
  height?: number;
  priority?: boolean;
  sizes?: string;
  /** Fill whatever box it is given, instead of standing at a fixed height. */
  fill?: boolean;
}) {
  return (
    <span className="art" style={{ height: fill ? "100%" : height }}>
      {!p.art && (
        <span className="art-mark">
          <ProjectMark slug={p.slug} label={p.name} h={height} />
        </span>
      )}

      {p.art?.fit === "cover" && (
        <Image
          className="art-cover"
          src={p.art.src}
          alt=""
          fill
          sizes={sizes}
          priority={priority}
          style={{ objectPosition: p.art.position ?? "center" }}
        />
      )}

      {p.art?.fit === "logo" && (
        <>
          <span className="art-mark">
            <ProjectMark slug={p.slug} label={p.name} h={height} />
          </span>
          <span className={`art-logo${p.art.plate ? " art-logo-plated" : ""}`}>
            {p.art.plate ? (
              <span className="plate">
                <Image src={p.art.src} alt="" fill sizes="240px" priority={priority} />
              </span>
            ) : (
              <Image src={p.art.src} alt="" fill sizes="220px" priority={priority} />
            )}
          </span>
        </>
      )}

      <span className="art-shade" aria-hidden="true" />
    </span>
  );
}
