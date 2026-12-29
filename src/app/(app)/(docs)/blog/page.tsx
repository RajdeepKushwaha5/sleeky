import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { PostItem } from "@/features/blog/components/post-item";
import { getAllPosts } from "@/features/blog/data/posts";

export const metadata: Metadata = {
  title: "Blog",
  description: "A collection of articles on development, design, and ideas.",
};

export default async function Page() {
  const allPosts = await getAllPosts();

  return (
    <div className="px-4 md:px-2">
      <PageHeader title="Writing">what I learned while building</PageHeader>

      <div className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2">
        {allPosts.map((post, index) => (
          <PostItem
            key={post.slug}
            post={post}
            shouldPreloadImage={index <= 4}
          />
        ))}
      </div>
    </div>
  );
}
