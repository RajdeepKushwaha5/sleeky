import dayjs from "dayjs";
import Script from "next/script";
import type { ProfilePage as PageSchema, WithContext } from "schema-dts";

import { PixelLandscape } from "@/features/landscape/components/pixel-landscape";
import { Awards } from "@/features/profile/components/awards";
import { Blog } from "@/features/profile/components/blog";
import { Experiences } from "@/features/profile/components/experiences";
import { GitHubContributions } from "@/features/profile/components/github-contributions";
import { Intro } from "@/features/profile/components/intro";
import { OSSContributions } from "@/features/profile/components/oss-contributions";
import { Projects } from "@/features/profile/components/projects";
import { Screen } from "@/features/profile/components/screen";
import { ScreenPaging } from "@/features/profile/components/screen-paging";
import { SectionIndex } from "@/features/profile/components/section-index";
import { TechStack } from "@/features/profile/components/tech-stack";
import { USER } from "@/features/profile/data/user";

export default function Page() {
  return (
    <>
      <PixelLandscape />
      <ScreenPaging />
      <div className="profile-shell relative mx-auto md:max-w-3xl">
        <Script
          id="profile-page-jsonld"
          type="application/ld+json"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(getPageJsonLd()).replace(/</g, "\\u003c"),
          }}
        />
        <Screen id="intro">
          <Intro />
        </Screen>
        <Screen id="work">
          <Experiences />
        </Screen>
        <Screen id="builds">
          <Projects />
        </Screen>
        <Screen id="toolkit">
          <TechStack />
          <GitHubContributions />
        </Screen>
        <Screen id="open-source">
          <OSSContributions />
        </Screen>
        <Screen id="writing">
          <Blog />
        </Screen>
        <Screen id="honors">
          <Awards />
        </Screen>
      </div>
      <SectionIndex />
    </>
  );
}

function getPageJsonLd(): WithContext<PageSchema> {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    dateCreated: dayjs(USER.dateCreated).toISOString(),
    dateModified: dayjs().toISOString(),
    mainEntity: {
      "@type": "Person",
      name: USER.displayName,
      identifier: USER.username,
      image: USER.avatar,
    },
  };
}
