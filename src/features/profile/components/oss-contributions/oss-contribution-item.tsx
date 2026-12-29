import { PixelIcon } from "@/components/pixel-icon";

import type { OSSContribution } from "../../types/oss-contributions";

export function OSSContributionItem({
  contribution,
}: {
  contribution: OSSContribution;
}) {
  return (
    <a
      href={contribution.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-start gap-3.5 py-3 text-[15px] leading-snug"
    >
      <PixelIcon
        name="merge"
        className="hop mt-0.5 shrink-0 text-[#8250df] dark:text-[#a371f7]"
      />
      <span className="min-w-0 flex-1">
        <strong className="line-clamp-2 font-semibold wrap-break-word text-foreground sm:line-clamp-1">
          {contribution.title}
        </strong>
        <span className="mt-1 block text-sm text-foreground/62">
          {contribution.organization} · {contribution.year}
        </span>
      </span>
      <PixelIcon
        name="external"
        className="mt-1 shrink-0 text-foreground/45 transition-colors group-hover:text-foreground"
      />
    </a>
  );
}
