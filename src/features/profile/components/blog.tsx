import dayjs from "dayjs";
import Link from "next/link";

import { PixelIcon } from "@/components/pixel-icon";
import { getAllPosts } from "@/features/blog/data/posts";

import { Panel, PanelHeader, PanelNote, PanelTitle } from "./panel";

const VISIBLE_POSTS = 7;

export async function Blog() {
  const allPosts = await getAllPosts();

  return (
    <Panel id="blog">
      <PanelHeader>
        <PanelTitle>Writing</PanelTitle>
        <PanelNote>what I learned while building</PanelNote>
      </PanelHeader>

      <ul>
        {allPosts.slice(0, VISIBLE_POSTS).map(({ slug, metadata }) => (
          <li key={slug}>
            <Link
              href={`/blog/${slug}`}
              className="group/post flex items-baseline gap-4 py-2 text-[15px] leading-snug sm:gap-6"
            >
              <time
                dateTime={dayjs(metadata.createdAt).toISOString()}
                className="w-[4.5rem] shrink-0 text-sm text-foreground/62"
              >
                {dayjs(metadata.createdAt).format("MMM YYYY")}
              </time>
              <span className="font-semibold text-foreground decoration-foreground/40 underline-offset-4 group-hover/post:underline sm:truncate">
                {metadata.title}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <Link href="/blog" className="quiet-action mt-3">
        all posts
        <PixelIcon name="arrow" />
      </Link>
    </Panel>
  );
}
