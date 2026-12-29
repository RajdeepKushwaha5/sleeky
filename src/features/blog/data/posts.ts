import type { Post, PostMetadata } from "@/features/blog/types/post";
import { withoutDashes, withoutDashesInTitle } from "@/lib/dashes";

import { getLiveMediumPosts } from "../lib/fetch-medium";
import type { MediumPost } from "./medium-posts";

// MDX file reading is intentionally removed — posts come from the bundled JSON only.
// If you need MDX posts, add a server action or API route that reads the file system.

/**
 * Convert Medium posts to Post format for unified blog system
 */
function convertMediumPostsToPosts(mediumPosts: MediumPost[]): Post[] {
  return mediumPosts.map((mediumPost) => {
    // Parse RFC 2822 date format to Date object, then format as YYYY-MM-DD
    const parseDate = (dateStr: string) => {
      const date = new Date(dateStr);
      return date.toISOString().split("T")[0]; // Convert to YYYY-MM-DD format
    };

    // Create a URL-safe slug by encoding the Medium post ID
    const createSlug = (id: string) => {
      // Extract the post ID from the URL and make it URL-safe
      const postId = id.split("/").pop() || id;
      return `medium-${postId}`;
    };

    return {
      metadata: {
        title: withoutDashesInTitle(mediumPost.title),
        description: withoutDashes(mediumPost.description),
        image: mediumPost.image,
        category: "medium", // Special category for Medium posts
        icon: "ExternalLink", // Use external link icon
        new: false,
        pinned: false,
        createdAt: parseDate(mediumPost.publishedAt), // Convert to YYYY-MM-DD format
        updatedAt: mediumPost.updatedAt
          ? parseDate(mediumPost.updatedAt)
          : parseDate(mediumPost.publishedAt),
      } as PostMetadata,
      slug: createSlug(mediumPost.id), // Create URL-safe slug
      content: withoutDashes(mediumPost.content),
      // Add Medium-specific metadata
      mediumUrl: mediumPost.url,
      mediumTags: mediumPost.tags,
      mediumAuthor: mediumPost.author,
    };
  }) as Post[];
}

export async function getAllPosts() {
  const mediumPosts = convertMediumPostsToPosts(await getLiveMediumPosts());

  // Sort posts: pinned first, then by date (newest first)
  return mediumPosts.sort((a, b) => {
    if (a.metadata.pinned && !b.metadata.pinned) return -1;
    if (!a.metadata.pinned && b.metadata.pinned) return 1;

    return (
      new Date(b.metadata.createdAt).getTime() -
      new Date(a.metadata.createdAt).getTime()
    );
  });
}

export async function getPostBySlug(slug: string) {
  return (await getAllPosts()).find((post) => post.slug === slug);
}

export async function getPostsByCategory(category: string) {
  return (await getAllPosts()).filter(
    (post) => post.metadata?.category === category
  );
}

export function findNeighbour(posts: Post[], slug: string) {
  const len = posts.length;

  for (let i = 0; i < len; ++i) {
    if (posts[i].slug === slug) {
      return {
        previous: i > 0 ? posts[i - 1] : null,
        next: i < len - 1 ? posts[i + 1] : null,
      };
    }
  }

  return { previous: null, next: null };
}
