"use client";

import { use } from "react";

import type { Activity } from "@/components/ui/contribution-graph";
import { GITHUB_USERNAME } from "@/config/site";

import { toCommitWeeks } from "../../lib/commit-weeks";
import { CommitField } from "./commit-field";

export function GitHubContributionGraph({
  contributions,
}: {
  contributions: Promise<Activity[]>;
}) {
  const weeks = toCommitWeeks(use(contributions));
  if (weeks.length === 0) return null;

  const total = weeks
    .reduce((sum, week) => sum + week.total, 0)
    .toLocaleString("en");

  return (
    <>
      <CommitField
        weeks={weeks}
        label={`${total} GitHub contributions in the last year, drawn as one flower per week`}
      />
      <p className="mt-2 text-sm text-foreground/62 short:mt-1">
        <a
          className="font-semibold text-foreground underline-offset-4 hover:underline"
          href={`https://github.com/${GITHUB_USERNAME}`}
          target="_blank"
          rel="noopener"
        >
          {total} contributions
        </a>{" "}
        in the last year · each flower is a week, my best ones bloom orange
      </p>
    </>
  );
}

/** Holds the field's height so nothing jumps when it arrives. */
export function GitHubContributionFallback() {
  return <div className="h-[176px]" />;
}
