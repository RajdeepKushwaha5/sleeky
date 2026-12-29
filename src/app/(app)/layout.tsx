import dynamic from "next/dynamic";
import { Fragment } from "react";

import { NoiseOverlay } from "@/components/noise-overlay";
import { PageIndex } from "@/components/page-index";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ToggleTheme } from "@/components/toggle-theme";

const ScrollTop = dynamic(() =>
  import("@/components/scroll-top").then((mod) => mod.ScrollTop)
);

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Fragment key="app-frame">
        <NoiseOverlay />
        <SiteHeader />
        <main
          id="main-content"
          className="relative z-10 max-w-screen overflow-x-clip px-2 pt-6 pb-32"
        >
          {children}
        </main>
        <PageIndex />
        <SiteFooter />
        <ToggleTheme />
      </Fragment>

      <ScrollTop key="scroll-top" />
    </>
  );
}
