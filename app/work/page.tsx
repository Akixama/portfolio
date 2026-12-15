import type { Metadata } from "next";
import { getSnapshot } from "@/lib/github";
import { buildView } from "@/lib/view";
import { PROJECTS } from "@/lib/projects";
import { PageHero, BigNumbers } from "@/components/PageHero";
import { WorkBoard } from "@/components/WorkBoard";
import { CountUp } from "@/components/CountUp";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "Work",
  description:
    "Every project, filterable by status, kind and stack: products, client work, research and the ones built for fun.",
};

export default async function WorkPage() {
  const snapshot = await getSnapshot();
  const { pushedAt, pushCounts } = buildView(snapshot);

  const live = PROJECTS.filter((p) => p.status === "live").length;
  const openable = PROJECTS.filter((p) => p.url).length;
  const chains = new Set(PROJECTS.map((p) => p.chain).filter(Boolean)).size;

  return (
    <>
      <PageHero
        eyebrow={`${PROJECTS.length} projects`}
        title="Everything, in one place."
        sub="Products, client work and research. Nine things, not everything: the practice repos, the weekend jokes and the ideas another project replaced are not on here."
        aside={
          <BigNumbers
            items={[
              { v: <CountUp to={live} />, label: "live" },
              { v: <CountUp to={openable} />, label: "you can open" },
              { v: <CountUp to={chains} />, label: "chains and platforms" },
            ]}
          />
        }
      />

      <div className="wrap page-body">
        <WorkBoard projects={PROJECTS} pushedAt={pushedAt} pushCounts={pushCounts} />
      </div>
    </>
  );
}
