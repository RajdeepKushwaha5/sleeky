import dayjs from "dayjs";

import { Markdown } from "@/components/markdown";
import { PixelIcon } from "@/components/pixel-icon";
import {
  CollapsibleContent,
  CollapsibleTrigger,
  CollapsibleWithContext,
} from "@/components/ui/collapsible";
import { Prose } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

import type { Award } from "../../types/awards";

const isWin = (prize: string) => /winner|1st/i.test(prize);

export function AwardItem({
  className,
  award,
}: {
  className?: string;
  award: Award;
}) {
  const canExpand = !!award.description;

  return (
    <CollapsibleWithContext disabled={!canExpand} asChild>
      <div className={className}>
        <div className="flex items-center gap-1">
          <CollapsibleTrigger
            className={cn(
              "group/award flex min-w-0 flex-1 items-center gap-3.5 py-2.5 text-left text-[15px] leading-snug short:py-1.5",
              canExpand && "cursor-pointer"
            )}
            disabled={!canExpand}
          >
            <PixelIcon
              name={isWin(award.prize) ? "trophy" : "medal"}
              className="hop shrink-0"
            />
            <span className="min-w-0 flex-1">
              <strong className="block font-semibold text-foreground sm:truncate">
                {award.title}
              </strong>
              <span className="mt-0.5 block text-sm text-foreground/62">
                {award.prize} ·{" "}
                <time dateTime={dayjs(award.date).toISOString()}>
                  {dayjs(award.date).format("MMM YYYY")}
                </time>
              </span>
            </span>
            {canExpand && (
              <PixelIcon
                name="chevron"
                className="shrink-0 text-foreground/45 transition group-hover/award:text-foreground group-data-[state=open]/award:rotate-180"
              />
            )}
          </CollapsibleTrigger>

          {award.referenceLink && (
            <a
              href={award.referenceLink}
              target="_blank"
              rel="noopener"
              className="grid size-11 shrink-0 place-items-center text-foreground/45 transition-colors hover:text-foreground"
              aria-label={`${award.title}: open link`}
            >
              <PixelIcon name="external" />
            </a>
          )}
        </div>

        {canExpand && (
          <CollapsibleContent className="overflow-hidden duration-300 data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
            <Prose className="max-w-[38rem] pb-4 pl-[30px] text-[15px] text-foreground/66 [&_strong]:text-foreground">
              <Markdown>{award.description}</Markdown>
            </Prose>
          </CollapsibleContent>
        )}
      </div>
    </CollapsibleWithContext>
  );
}
