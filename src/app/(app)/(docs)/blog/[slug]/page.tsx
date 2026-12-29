import dayjs from "dayjs";
import { getTableOfContents } from "fumadocs-core/content/toc";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { BlogPosting as PageSchema, WithContext } from "schema-dts";

import { InlineTOC } from "@/components/inline-toc";
import { MDX } from "@/components/mdx";
import { PixelIcon } from "@/components/pixel-icon";
import { SidebarTOC } from "@/components/sidebar-toc";
import { Button } from "@/components/ui/button";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { Prose } from "@/components/ui/typography";
import { SITE_INFO } from "@/config/site";
import { PostKeyboardShortcuts } from "@/features/blog/components/post-keyboard-shortcuts";
import { LLMCopyButtonWithViewOptions } from "@/features/blog/components/post-page-actions";
import { PostShareMenu } from "@/features/blog/components/post-share-menu";
import { PostViewCount } from "@/features/blog/components/post-view-count";
import { RelatedPosts } from "@/features/blog/components/related-posts";
import { SocialShareButtons } from "@/features/blog/components/social-share-buttons";
import {
  findNeighbour,
  getAllPosts,
  getPostBySlug,
} from "@/features/blog/data/posts";
import type { Post } from "@/features/blog/types/post";
import { USER } from "@/features/profile/data/user";

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const slug = (await params).slug;
  const post = await getPostBySlug(slug);

  if (!post) {
    return notFound();
  }

  const { title, description, image, createdAt, updatedAt } = post.metadata;

  const postUrl = getPostUrl(post);
  const ogImage = image || `/og/simple?title=${encodeURIComponent(title)}`;

  return {
    title,
    description,
    alternates: {
      canonical: postUrl,
    },
    openGraph: {
      url: postUrl,
      type: "article",
      publishedTime: dayjs(createdAt).toISOString(),
      modifiedTime: dayjs(updatedAt).toISOString(),
      images: {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: title,
      },
    },
    twitter: {
      card: "summary_large_image",
      images: [ogImage],
    },
  };
}

function getPageJsonLd(post: Post): WithContext<PageSchema> {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.metadata.title,
    description: post.metadata.description,
    image:
      post.metadata.image ||
      `/og/simple?title=${encodeURIComponent(post.metadata.title)}`,
    url: `${SITE_INFO.url}${getPostUrl(post)}`,
    datePublished: dayjs(post.metadata.createdAt).toISOString(),
    dateModified: dayjs(post.metadata.updatedAt).toISOString(),
    author: {
      "@type": "Person",
      name: USER.displayName,
      identifier: USER.username,
      image: USER.avatar,
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{
    slug: string;
  }>;
}) {
  const slug = (await params).slug;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const toc =
    post.metadata.category === "medium" ? [] : getTableOfContents(post.content);

  const allPosts = await getAllPosts();
  const { previous, next } = findNeighbour(allPosts, slug);

  return (
    <>
      <ScrollProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getPageJsonLd(post)).replace(/</g, "\\u003c"),
        }}
      />

      <PostKeyboardShortcuts basePath="/blog" previous={previous} next={next} />

      <div className="flex items-center justify-between px-4 pt-4 md:px-2">
        <Link href="/blog" className="quiet-action">
          <PixelIcon name="arrow" className="rotate-180" />
          all posts
        </Link>

        <div className="flex items-center gap-2">
          <LLMCopyButtonWithViewOptions
            markdownUrl={`${getPostUrl(post)}.mdx`}
            isComponent={post.metadata.category === "components"}
          />

          <PostShareMenu url={getPostUrl(post)} />

          {previous && (
            <Button variant="secondary" size="icon-sm" asChild>
              <Link href={`/blog/${previous.slug}`}>
                <ArrowLeftIcon />
                <span className="sr-only">Previous</span>
              </Link>
            </Button>
          )}

          {next && (
            <Button variant="secondary" size="icon-sm" asChild>
              <Link href={`/blog/${next.slug}`}>
                <span className="sr-only">Next</span>
                <ArrowRightIcon />
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="relative flex gap-8 px-4 pt-6 md:px-2">
        {/* Main Content */}
        <Prose className="min-w-0 flex-1">
          <h1 className="mb-3 text-[clamp(1.9rem,7vw,2.375rem)] leading-[1.15] font-semibold tracking-[-0.02em]">
            {post.metadata.title}
          </h1>

          <div className="not-prose mb-6 flex items-center gap-2 text-sm text-foreground/62">
            <time dateTime={dayjs(post.metadata.createdAt).toISOString()}>
              {dayjs(post.metadata.createdAt).format("MMM D, YYYY")}
            </time>
            <span aria-hidden>·</span>
            <PostViewCount slug={slug} />
          </div>

          <p className="lead mt-6 mb-6">{post.metadata.description}</p>

          <InlineTOC items={toc} />

          <div>
            {post.metadata.category === "medium" ? (
              // For Medium posts, render HTML content directly
              <div
                className="prose max-w-none font-sans text-foreground prose-zinc dark:prose-invert prose-headings:font-serif prose-headings:font-semibold prose-a:text-foreground prose-a:underline prose-a:underline-offset-4 prose-code:rounded-md prose-code:border prose-code:bg-muted/50 prose-code:px-[0.3rem] prose-code:py-[0.2rem] prose-code:text-sm prose-hr:border-edge"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />
            ) : (
              // For regular MDX posts, use the MDX component
              <MDX code={post.content} />
            )}
          </div>

          {/* Social Sharing Buttons */}
          <SocialShareButtons
            url={getPostUrl(post)}
            title={post.metadata.title}
          />

          {/* Related Posts Section */}
          <RelatedPosts currentSlug={slug} posts={allPosts} maxPosts={3} />
        </Prose>

        {/* Sidebar TOC */}
        <SidebarTOC items={toc} />
      </div>
    </>
  );
}

function getPostUrl(post: Post) {
  const isComponent = post.metadata.category === "components";
  return isComponent ? `/components/${post.slug}` : `/blog/${post.slug}`;
}
