import Image from "next/image";
import Link from "next/link";

import { PixelIcon } from "@/components/pixel-icon";
import type { Project } from "@/features/profile/types/projects";
import { hasCaseStudy } from "@/features/projects/data/case-studies";

const VISIBLE_SKILLS = 4;
const TEXT_LINK =
  "inline-flex min-h-8 items-center text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground";

export function ProjectItem({
  project,
  shouldPreloadImage,
}: {
  project: Project;
  shouldPreloadImage?: boolean;
}) {
  const hasStudy = hasCaseStudy(project.id);
  const newTab = { target: "_blank", rel: "noopener noreferrer" };
  const mainLink = hasStudy
    ? { href: `/projects/${project.id}` }
    : { href: project.link, ...newTab };

  return (
    <article className="group/project text-[15px]">
      <Link
        {...mainLink}
        aria-hidden
        tabIndex={-1}
        className="relative block aspect-[19/10] overflow-hidden bg-foreground/5"
      >
        {project.logo ? (
          <Image
            src={project.logo}
            alt=""
            fill
            sizes="(min-width: 768px) 368px, (min-width: 640px) 50vw, 100vw"
            className="object-cover object-top transition duration-300 [@media(hover:hover)]:grayscale [@media(hover:hover)]:group-hover/project:grayscale-0"
            priority={shouldPreloadImage}
            unoptimized
          />
        ) : (
          <span className="flex size-full items-center justify-center font-serif text-6xl text-foreground/30">
            {project.title.charAt(0)}
          </span>
        )}
      </Link>

      <h2 className="mt-4 leading-snug font-semibold text-foreground">
        {project.title}
        {project.award && (
          <>
            <PixelIcon
              name="trophy"
              className="ml-2 inline shrink-0 align-[-0.12em]"
            />
            <span className="sr-only">({project.award})</span>
          </>
        )}
      </h2>
      {project.description && (
        <p className="mt-1.5 line-clamp-2 leading-relaxed text-foreground/66">
          {project.description.split("\n")[0]}
        </p>
      )}
      <p className="mt-2 text-sm text-foreground/62">
        {project.skills.slice(0, VISIBLE_SKILLS).join(" · ")}
      </p>

      <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-foreground/62">
        <Link
          {...mainLink}
          className={TEXT_LINK}
          aria-label={`${project.title}: ${hasStudy ? "case study" : "visit"}`}
        >
          {hasStudy ? "case study" : "visit"}
        </Link>
        {project.githubUrl && (
          <>
            <span aria-hidden>·</span>
            <Link
              href={project.githubUrl}
              {...newTab}
              className={TEXT_LINK}
              aria-label={`${project.title} source code`}
            >
              code
            </Link>
          </>
        )}
        <span aria-hidden>·</span>
        <span>{project.period.start.split("-")[0]}</span>
      </p>
    </article>
  );
}
