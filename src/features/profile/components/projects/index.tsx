import Link from "next/link";

import { PixelIcon } from "@/components/pixel-icon";

import { PROJECTS } from "../../data/projects";
import { Panel, PanelHeader, PanelNote, PanelTitle } from "../panel";
import { ProjectCard } from "./project-card";

const VISIBLE_PROJECTS = 6;

export function Projects() {
  return (
    <Panel id="projects">
      <PanelHeader>
        <PanelTitle>Projects</PanelTitle>
        <PanelNote>
          things I&apos;ve built ·{" "}
          <PixelIcon name="trophy" className="mr-0.5 inline align-[-0.12em]" />{" "}
          won a hackathon
        </PanelNote>
      </PanelHeader>

      <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 short:gap-y-2">
        {PROJECTS.slice(0, VISIBLE_PROJECTS).map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>

      {PROJECTS.length > VISIBLE_PROJECTS && (
        <Link href="/projects" className="quiet-action mt-5 short:mt-2">
          all {PROJECTS.length} projects
          <PixelIcon name="arrow" />
        </Link>
      )}
    </Panel>
  );
}
