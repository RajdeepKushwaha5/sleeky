"use client";

import { AnimatePresence, motion } from "motion/react";
import React from "react";

import type { Project } from "@/features/profile/types/projects";
import { cn } from "@/lib/utils";

import {
  getProjectCategory,
  PROJECT_CATEGORIES,
  type ProjectCategory,
} from "../lib/categorize";
import { ProjectItem } from "./project-item";

type Filter = "All" | ProjectCategory;

export function ProjectsGrid({ projects }: { projects: Project[] }) {
  const [active, setActive] = React.useState<Filter>("All");

  // Only show filter chips for categories that actually have projects.
  const filters = React.useMemo<Filter[]>(() => {
    const present = new Set(projects.map(getProjectCategory));
    return ["All", ...PROJECT_CATEGORIES.filter((c) => present.has(c))];
  }, [projects]);

  const counts = React.useMemo(() => {
    const map: Record<string, number> = { All: projects.length };
    for (const project of projects) {
      const category = getProjectCategory(project);
      map[category] = (map[category] ?? 0) + 1;
    }
    return map;
  }, [projects]);

  const visible =
    active === "All"
      ? projects
      : projects.filter((p) => getProjectCategory(p) === active);

  return (
    <section>
      {/* Filter chips */}
      <div className="mb-6 flex flex-wrap items-center gap-x-6">
        {filters.map((filter) => {
          const isActive = active === filter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => setActive(filter)}
              aria-pressed={isActive}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-[15px] underline-offset-8 transition-colors",
                isActive
                  ? "font-semibold text-foreground underline decoration-[#f0a42b] decoration-2"
                  : "text-foreground/62 hover:text-foreground"
              )}
            >
              {filter === "All" ? "all" : filter}
              <span className="text-sm font-normal text-foreground/62">
                {counts[filter] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <motion.div
        layout
        className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2"
      >
        <AnimatePresence mode="popLayout">
          {visible.map((project, index) => (
            <motion.div
              key={project.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <ProjectItem project={project} shouldPreloadImage={index < 6} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
