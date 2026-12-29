import dayjs from "dayjs";
import Image from "next/image";
import Link from "next/link";
import React from "react";

import type { Post } from "@/features/blog/types/post";
import { cn } from "@/lib/utils";

import { calculateReadingTime, formatReadingTime } from "../lib/reading-time";
import { PostViewCountReadOnly } from "./post-view-count";

export function PostItem({
  post,
  shouldPreloadImage,
  compact = false,
}: {
  post: Post;
  shouldPreloadImage?: boolean;
  compact?: boolean;
}) {
  const readingTime = calculateReadingTime(post.content);

  return (
    <Link
      href={`/blog/${post.slug}`}
      prefetch={true}
      className={cn("group/post flex flex-col")}
    >
      {post.metadata.image && !compact && (
        <div className="relative overflow-hidden transition duration-300 select-none [@media(hover:hover)]:grayscale [@media(hover:hover)]:group-hover/post:grayscale-0">
          {/* Covers come in many shapes: show each whole, over a soft copy. */}
          <Image
            src={post.metadata.image}
            alt=""
            fill
            unoptimized
            className="scale-125 object-cover blur-xl"
          />
          <Image
            src={post.metadata.image}
            alt={post.metadata.title}
            width={1200}
            height={630}
            quality={100}
            priority={shouldPreloadImage}
            unoptimized
            className="relative aspect-[1200/630] w-full object-contain"
          />
        </div>
      )}

      <div className={cn("flex flex-col gap-1.5", !compact && "pt-4")}>
        <h3 className="text-[15px] leading-snug font-semibold wrap-break-word text-foreground decoration-foreground/40 underline-offset-4 group-hover/post:underline">
          {post.metadata.title}
          {post.metadata.new && (
            <span className="ml-2 inline-block size-[5px] -translate-y-px rounded-full bg-emerald-500/70" />
          )}
        </h3>

        <div className="flex flex-wrap items-center gap-x-2 text-sm text-foreground/62">
          <time
            dateTime={dayjs(post.metadata.createdAt).toISOString()}
            className="whitespace-nowrap"
          >
            {dayjs(post.metadata.createdAt).format("MMM D, YYYY")}
          </time>
          <span aria-hidden>·</span>
          <span className="whitespace-nowrap">
            {formatReadingTime(readingTime)}
          </span>
          <span aria-hidden>·</span>
          <div className="whitespace-nowrap">
            <PostViewCountReadOnly slug={post.slug} />
          </div>
        </div>
      </div>
    </Link>
  );
}
