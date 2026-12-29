"use client";

import { usePathname } from "next/navigation";

import { IndexNav } from "./index-nav";

const PAGES = [
  { href: "/", label: "home" },
  { href: "/projects", label: "projects" },
  { href: "/blog", label: "writing" },
];

/** Bottom row on inner pages; the homepage lists its own sections instead. */
export function PageIndex() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  const active = PAGES.find(
    ({ href }) => href !== "/" && pathname.startsWith(href)
  );
  return <IndexNav label="Site" items={PAGES} active={active?.href} />;
}
