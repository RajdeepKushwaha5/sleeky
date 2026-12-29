"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import React from "react";

import { Markdown } from "@/components/markdown";
import { PixelIcon } from "@/components/pixel-icon";
import { Prose } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

import type { Experience } from "../../types/experiences";

function formatPeriod(period: { start: string; end?: string }): string {
  const fmt = (s: string) => {
    if (!s.includes(".")) return s;
    const [m, y] = s.split(".");
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return `${months[parseInt(m) - 1]} '${y.slice(2)}`;
  };
  if (!period.end) return `${fmt(period.start)} to now`;
  if (period.start === period.end) return fmt(period.start);
  return `${fmt(period.start)} to ${fmt(period.end)}`;
}

export function ExperienceItem({ experience }: { experience: Experience }) {
  const [isOpen, setIsOpen] = React.useState(false);
  const position = experience.positions[0];
  if (!position) return null;

  const period = (
    <span
      className={cn(
        "whitespace-nowrap",
        !position.employmentPeriod.end &&
          "text-emerald-700 dark:text-emerald-400"
      )}
    >
      {formatPeriod(position.employmentPeriod)}
    </span>
  );

  return (
    <div>
      <button
        type="button"
        className="group flex w-full cursor-pointer items-center gap-3.5 py-2.5 text-left short:py-2"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
      >
        <span className="hop flex size-8 shrink-0 items-center justify-center">
          {experience.companyLogo ? (
            <Image
              src={experience.companyLogo}
              alt=""
              width={28}
              height={28}
              className="object-contain"
              unoptimized
            />
          ) : (
            <PixelIcon name="window" />
          )}
        </span>

        <span className="min-w-0 flex-1 text-[15px] leading-snug">
          <strong className="font-semibold text-foreground">
            {experience.companyName}
          </strong>
          <span className="mt-0.5 block text-sm text-foreground/62">
            {position.title}
            <span className="max-[479px]:block sm:hidden">
              <span className="max-[479px]:hidden"> · </span>
              {period}
            </span>
          </span>
        </span>

        <span className="hidden shrink-0 text-right text-sm leading-snug text-foreground/62 sm:block">
          {period}
          {position.employmentType && (
            <span className="mt-0.5 block">
              {position.employmentType.toLowerCase()}
            </span>
          )}
        </span>

        <PixelIcon
          name="chevron"
          className={cn(
            "shrink-0 text-foreground/45 transition group-hover:text-foreground",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {/* Expandable details */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="max-w-[38rem] pt-1 pb-5 pl-[46px]">
              {position.link && (
                <Link
                  href={position.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mb-3 inline-flex items-center gap-2 text-sm text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
                >
                  {position.link.label}
                  <PixelIcon name="external" />
                </Link>
              )}

              {position.description && (
                <Prose className="text-[15px] leading-relaxed text-foreground/66 [&_strong]:text-foreground">
                  <Markdown>{position.description}</Markdown>
                </Prose>
              )}

              {position.skills && position.skills.length > 0 && (
                <p className="mt-3 text-sm text-foreground/62">
                  {position.skills.join(" · ")}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
