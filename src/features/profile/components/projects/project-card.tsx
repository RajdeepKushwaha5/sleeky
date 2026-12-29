"use client";

import Image from "next/image";
import Link from "next/link";
import React from "react";

import { PixelIcon } from "@/components/pixel-icon";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Project } from "@/features/profile/types/projects";
import { hasCaseStudy } from "@/features/projects/data/case-studies";

import { ProjectArt } from "./project-art";

const TEXT_LINK =
  "inline-flex min-h-8 cursor-pointer items-center text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground";

export function ProjectCard({ project }: { project: Project }) {
  const [title, subtitle = "Software Application"] = project.title.split(": ");
  const year = project.period.start.split("-")[0];
  const hasStudy = hasCaseStudy(project.id);

  const action = hasStudy ? (
    <Link href={`/projects/${project.id}`} className={TEXT_LINK}>
      case study
    </Link>
  ) : (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className={TEXT_LINK}>
          details
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] w-[calc(100vw-1.5rem)] max-w-2xl overflow-y-auto rounded-none border-foreground/15 bg-background p-4 text-foreground sm:max-h-[85vh] sm:w-[calc(100vw-2rem)] sm:p-6">
        <DialogHeader>
          <div className="mb-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-3">
            {project.logo && (
              <div className="relative size-12 shrink-0 overflow-hidden">
                <Image
                  src={project.logo}
                  alt={project.title}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            )}
            <div className="text-left">
              <DialogTitle className="font-serif text-2xl leading-tight font-semibold text-foreground">
                {project.title}
              </DialogTitle>
              <DialogDescription className="mt-1 text-sm text-foreground/62">
                {year}
                {project.award && ` · ${project.award.toLowerCase()}`}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-[15px] leading-relaxed whitespace-pre-line text-foreground/70">
            {project.description}
          </p>

          <p className="text-sm text-foreground/62">
            {project.skills.join(" · ")}
          </p>

          <div className="flex flex-wrap gap-x-6">
            <Link href={project.link} target="_blank" className="quiet-action">
              visit live
              <PixelIcon name="external" />
            </Link>
            {project.githubUrl && (
              <Link
                href={project.githubUrl}
                target="_blank"
                className="quiet-action"
              >
                source code
                <PixelIcon name="external" />
              </Link>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );

  return (
    <article className="group/project flex items-center gap-4">
      <ProjectArt id={project.id} />

      <div className="min-w-0 flex-1">
        <h3 className="flex items-center gap-2 text-[15px] leading-snug font-semibold text-foreground">
          {title}
          {project.award && (
            <>
              <PixelIcon name="trophy" className="shrink-0" />
              <span className="sr-only">({project.award})</span>
            </>
          )}
        </h3>
        <p className="mt-0.5 text-sm leading-snug text-foreground/62">
          {subtitle}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-foreground/62">
          {action}
          {project.githubUrl && (
            <>
              <span aria-hidden>·</span>
              <Link
                href={project.githubUrl}
                target="_blank"
                aria-label={`${title} source code`}
                className={TEXT_LINK}
              >
                code
              </Link>
            </>
          )}
          {/* No room for the year beside the links on the smallest phones. */}
          <span aria-hidden className="max-[379px]:hidden">
            ·
          </span>
          <span className="max-[379px]:hidden">{year}</span>
        </div>
      </div>
    </article>
  );
}
