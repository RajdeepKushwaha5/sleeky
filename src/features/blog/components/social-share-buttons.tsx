"use client";

import { useMemo } from "react";
import { toast } from "sonner";

import { copyText } from "@/utils/copy";

interface SocialShareButtonsProps {
  url: string;
  title: string;
}

export function SocialShareButtons({ url, title }: SocialShareButtonsProps) {
  const absoluteUrl = useMemo(() => {
    if (typeof window === "undefined") return url;
    return url.startsWith("http")
      ? url
      : new URL(url, window.location.origin).toString();
  }, [url]);

  const urlEncoded = encodeURIComponent(absoluteUrl);
  const titleEncoded = encodeURIComponent(title);

  const shareLinks = [
    {
      name: "copy link",
      onClick: () => {
        copyText(absoluteUrl);
        toast.success("Link copied to clipboard");
      },
    },
    {
      name: "Share on X",
      href: `https://x.com/intent/tweet?url=${urlEncoded}&text=${titleEncoded}`,
    },
    {
      name: "Share on LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite?url=${urlEncoded}`,
    },
    {
      name: "Share on Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${urlEncoded}`,
    },
  ];

  return (
    <div className="not-prose mt-14">
      <h2 className="font-serif text-2xl font-semibold">Share</h2>
      <div className="mt-1 flex flex-wrap gap-x-6">
        {shareLinks.map((link) => {
          if (link.onClick) {
            return (
              <button
                key={link.name}
                onClick={link.onClick}
                className="quiet-action"
                aria-label={link.name}
              >
                {link.name.replace("Share on ", "")}
              </button>
            );
          }

          return (
            <a
              key={link.name}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="quiet-action"
              aria-label={link.name}
            >
              {link.name.replace("Share on ", "")}
            </a>
          );
        })}
      </div>
    </div>
  );
}
