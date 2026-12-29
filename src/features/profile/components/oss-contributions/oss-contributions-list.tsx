"use client";

import { use } from "react";

import { PixelIcon } from "@/components/pixel-icon";
import { GITHUB_USERNAME } from "@/config/site";

import type { OSSContribution } from "../../types/oss-contributions";
import { OSSContributionItem } from "./oss-contribution-item";

export function OSSContributionsList({
  contributions,
}: {
  contributions: Promise<OSSContribution[]>;
}) {
  const data = use(contributions);

  return (
    <>
      {data.map((contribution) => (
        <OSSContributionItem
          key={contribution.id}
          contribution={contribution}
        />
      ))}

      <a
        href={`https://github.com/${GITHUB_USERNAME}`}
        target="_blank"
        rel="noopener noreferrer"
        className="quiet-action mt-2"
      >
        more on GitHub
        <PixelIcon name="arrow" />
      </a>
    </>
  );
}

export function OSSContributionsFallback() {
  return (
    <p className="h-[200px] text-[15px] text-foreground/62">
      fetching pull requests…
    </p>
  );
}
