"use client";

import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { INTRO_LINKS } from "@/features/profile/data/intro";
import { SCREENS } from "@/features/profile/data/screens";

export interface CommandLink {
  title: string;
  href: string;
}

const PAGES: CommandLink[] = [
  { title: "all projects", href: "/projects" },
  { title: "all posts", href: "/blog" },
];
const SECTIONS: CommandLink[] = SCREENS.map(({ id, label }) => ({
  title: label,
  href: `/#${id}`,
}));
const ELSEWHERE: CommandLink[] = INTRO_LINKS.map(({ label, href }) => ({
  title: label,
  href,
}));
const THEMES = ["light", "dark", "system"];

const TYPING = "input, textarea, select, [contenteditable]";

/** Footer button and dialog for jumping anywhere on the site. */
export function CommandMenu({
  posts,
  className,
}: {
  posts: CommandLink[];
  className?: string;
}) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isShortcut =
        event.key === "/" ||
        (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey));
      if (!isShortcut || (event.target as Element).closest?.(TYPING)) return;
      event.preventDefault();
      setIsOpen((open) => !open);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const follow = (href: string) => {
    setIsOpen(false);
    if (href.startsWith("/")) router.push(href);
    else if (href.startsWith("mailto:")) window.location.assign(href);
    else window.open(href, "_blank", "noopener");
  };

  const groups = [
    { heading: "sections", links: SECTIONS },
    { heading: "pages", links: PAGES },
    { heading: "writing", links: posts },
    { heading: "elsewhere", links: ELSEWHERE },
  ];

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => setIsOpen(true)}
      >
        <kbd>/</kbd>
        search
      </button>

      <CommandDialog
        title="Search"
        description="Jump to a section, page or post"
        open={isOpen}
        onOpenChange={setIsOpen}
      >
        <CommandInput placeholder="where to?" aria-label="Search the site" />
        <CommandList data-lenis-prevent>
          <CommandEmpty>nothing by that name</CommandEmpty>
          {groups.map(({ heading, links }) => (
            <CommandGroup key={heading} heading={heading}>
              {links.map(({ title, href }) => (
                <CommandItem
                  key={href}
                  value={`${heading} ${title}`}
                  onSelect={() => follow(href)}
                >
                  {title}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
          <CommandGroup heading="theme">
            {THEMES.map((theme) => (
              <CommandItem
                key={theme}
                value={`theme ${theme}`}
                onSelect={() => {
                  setIsOpen(false);
                  setTheme(theme);
                }}
              >
                {theme}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
