import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PixelIcon } from "@/components/pixel-icon";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { PixelLandscape } from "@/features/landscape/components/pixel-landscape";
import { PROJECTS } from "@/features/profile/data/projects";
import { getCaseStudy } from "@/features/projects/data/case-studies";
import type { CaseStudySection } from "@/features/projects/types/case-study";

export async function generateStaticParams() {
  // Only generate pages for projects with case studies
  const projectsWithCaseStudies = PROJECTS.filter((p) => getCaseStudy(p.id));
  return projectsWithCaseStudies.map((project) => ({
    slug: project.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const slug = (await params).slug;
  const project = PROJECTS.find((p) => p.id === slug);

  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: `${project.title} | Case Study`,
    description: project.description?.split("\n")[0] || project.title,
  };
}

function Section({ section }: { section: CaseStudySection }) {
  return (
    <section>
      <h2 className="font-serif text-2xl font-semibold tracking-[-0.01em]">
        {section.title}
      </h2>
      <p className="mt-3 text-base leading-[1.75] text-foreground/70">
        {section.content}
      </p>
      {section.highlights && section.highlights.length > 0 && (
        <ul className="mt-4 grid gap-x-8 gap-y-2.5 text-[15px] leading-relaxed text-foreground/70 sm:grid-cols-2">
          {section.highlights.map((highlight) => (
            <li key={highlight} className="flex items-start gap-3">
              <PixelIcon name="check" className="mt-1.5 shrink-0" />
              {highlight}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const slug = (await params).slug;
  const project = PROJECTS.find((p) => p.id === slug);
  const caseStudy = getCaseStudy(slug);

  if (!project || !caseStudy) {
    notFound();
  }

  const sections = [
    caseStudy.problem,
    caseStudy.process,
    caseStudy.solution,
    caseStudy.results,
  ];

  return (
    <>
      <ScrollProgress />
      <PixelLandscape scene="projects" />

      <article className="mx-auto max-w-3xl px-4 md:px-2">
        <Link href="/projects" className="quiet-action mt-4">
          <PixelIcon name="arrow" className="rotate-180" />
          all projects
        </Link>

        <header className="mt-4">
          <h1 className="font-serif text-[clamp(1.9rem,7vw,2.375rem)] leading-[1.15] font-semibold tracking-[-0.02em]">
            {project.title}
          </h1>
          {project.description && (
            <p className="mt-3 text-base leading-[1.75] text-foreground/70">
              {project.description.split("\n")[0]}
            </p>
          )}
          {project.award && (
            <p className="mt-3 flex items-center gap-2 text-[15px] font-semibold">
              <PixelIcon name="trophy" />
              {project.award}
            </p>
          )}

          <div className="mt-2 flex flex-wrap gap-x-6">
            <Link
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="quiet-action"
            >
              visit live
              <PixelIcon name="external" />
            </Link>
            {project.githubUrl && (
              <Link
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="quiet-action"
              >
                source code
                <PixelIcon name="external" />
              </Link>
            )}
          </div>
        </header>

        {project.logo && (
          <div className="relative mt-6 aspect-video w-full overflow-hidden">
            <Image
              src={project.logo}
              alt={project.title}
              fill
              className="object-cover object-top"
              priority
              unoptimized
            />
          </div>
        )}

        {caseStudy.metrics && caseStudy.metrics.length > 0 && (
          <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-4">
            {caseStudy.metrics.map((metric) => (
              <div key={metric.label} className="flex flex-col-reverse">
                <dt className="text-sm text-foreground/62">{metric.label}</dt>
                <dd className="font-serif text-2xl font-semibold">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
        <p className="mt-6 text-sm leading-relaxed text-foreground/62">
          {project.skills.join(" · ")}
        </p>

        <div className="mt-12 grid gap-12">
          {sections.map((section) => (
            <Section key={section.title} section={section} />
          ))}
        </div>

        <div className="mt-14 flex flex-wrap gap-x-8">
          <Link href="/#intro" className="quiet-action">
            work with me
            <PixelIcon name="arrow" />
          </Link>
          <Link href="/projects" className="quiet-action">
            more projects
            <PixelIcon name="arrow" />
          </Link>
        </div>
      </article>
    </>
  );
}
