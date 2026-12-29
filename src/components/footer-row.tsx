"use client";

import { useEffect, useState } from "react";

import { type CommandLink, CommandMenu } from "./command-menu";
import { PixelIcon } from "./pixel-icon";

type Note = "shortcuts" | "colophon";

const SHORTCUTS = [
  { keys: ["↓", "↑"], does: "next, previous section" },
  { keys: ["/"], does: "search" },
  { keys: ["?"], does: "this list" },
];

/** Last line of every page; two of its items unfold a short note below. */
export function FooterRow({
  repository,
  posts,
}: {
  repository: { url: string; name: string; commit?: string };
  posts: CommandLink[];
}) {
  const [note, setNote] = useState<Note | null>(null);
  const toggle = (next: Note) =>
    setNote((current) => (current === next ? null : next));

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isTyping = (event.target as Element).closest?.(
        "input, textarea, select, [contenteditable]"
      );
      if (event.key !== "?" || isTyping) return;
      setNote("shortcuts");
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "smooth",
      });
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <div className="footer-items">
        <a href={repository.url} target="_blank" rel="noopener noreferrer">
          <PixelIcon name="commit" />
          {repository.name} {repository.commit}
        </a>
        <button
          type="button"
          aria-expanded={note === "shortcuts"}
          aria-controls="footer-note"
          onClick={() => toggle("shortcuts")}
        >
          <kbd>?</kbd>
          shortcuts
        </button>
        <CommandMenu posts={posts} />
        <a href="/rss">rss</a>
        <button
          type="button"
          aria-expanded={note === "colophon"}
          aria-controls="footer-note"
          onClick={() => toggle("colophon")}
        >
          <PixelIcon
            name="chevron"
            className={note === "colophon" ? "rotate-180" : undefined}
          />
          colophon
        </button>
      </div>

      <div id="footer-note" className="footer-note">
        {note === "shortcuts" &&
          SHORTCUTS.map(({ keys, does }) => (
            <span key={does}>
              {keys.map((key) => (
                <kbd key={key}>{key}</kbd>
              ))}
              {does}
            </span>
          ))}
        {note === "colophon" && (
          <p>
            set in Fraunces and Literata, built with Next.js and Tailwind. every
            pixel picture here is drawn by code.
          </p>
        )}
      </div>
    </>
  );
}
