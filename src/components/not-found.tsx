import Link from "next/link";

import { PixelLandscape } from "@/features/landscape/components/pixel-landscape";
import { cn } from "@/lib/utils";

import { PageHeader } from "./page-header";
import { PixelIcon } from "./pixel-icon";

export function NotFound({ className }: { className?: string }) {
  return (
    <div className={cn("min-h-[70svh] overflow-x-clip pt-6", className)}>
      <PixelLandscape scene="lost" />
      <div className="mx-auto max-w-3xl px-4 pt-[8svh] md:px-2">
        <PageHeader title="Nothing out here">
          404 · this page doesn&apos;t exist, or it has moved
        </PageHeader>
        <Link href="/" className="quiet-action">
          take me home
          <PixelIcon name="arrow" />
        </Link>
      </div>
    </div>
  );
}
