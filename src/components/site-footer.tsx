import { SOURCE_CODE_GITHUB_REPO, SOURCE_CODE_GITHUB_URL } from "@/config/site";
import { getAllPosts } from "@/features/blog/data/posts";

import { FooterRow } from "./footer-row";

const SHORT_SHA = 7;

export async function SiteFooter() {
  const posts = await getAllPosts();

  return (
    <footer className="site-footer">
      <FooterRow
        repository={{
          url: SOURCE_CODE_GITHUB_URL,
          name: SOURCE_CODE_GITHUB_REPO,
          commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, SHORT_SHA),
        }}
        posts={posts.map(({ slug, metadata }) => ({
          title: metadata.title,
          href: `/blog/${slug}`,
        }))}
      />
    </footer>
  );
}
