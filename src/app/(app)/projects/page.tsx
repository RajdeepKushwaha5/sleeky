import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { PixelIcon } from "@/components/pixel-icon";
import { GITHUB_USERNAME } from "@/config/site";
import { PixelLandscape } from "@/features/landscape/components/pixel-landscape";
import { PROJECTS } from "@/features/profile/data/projects";
import { ProjectsGrid } from "@/features/projects/components/projects-grid";
import { hasCaseStudy } from "@/features/projects/data/case-studies";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "A showcase of my projects, from collaborative coding platforms to cultural desktop experiences.",
};

export default function ProjectsPage() {
  // Sort projects: case studies first (keeps flagship work prominent), then
  // preserve authored order for the rest.
  const sortedProjects = [...PROJECTS].sort((a, b) => {
    const aHasStudy = hasCaseStudy(a.id);
    const bHasStudy = hasCaseStudy(b.id);
    if (aHasStudy && !bHasStudy) return -1;
    if (!aHasStudy && bHasStudy) return 1;
    return 0;
  });

  return (
    <>
      <PixelLandscape scene="projects" />
      <div className="mx-auto max-w-3xl px-4 md:px-2">
        <PageHeader title="Projects">
          everything I&apos;ve built ·{" "}
          <PixelIcon name="trophy" className="mr-0.5 inline align-[-0.12em]" />{" "}
          won a hackathon
        </PageHeader>

        <ProjectsGrid projects={sortedProjects} />

        <a
          href={`https://github.com/${GITHUB_USERNAME}`}
          target="_blank"
          rel="noopener noreferrer"
          className="quiet-action mt-10"
        >
          more on GitHub
          <PixelIcon name="arrow" />
        </a>
      </div>
    </>
  );
}
