import {
  Marquee,
  MarqueeContent,
  MarqueeFade,
  MarqueeItem,
} from "@/components/ui/marquee";

import { TESTIMONIALS_1, TESTIMONIALS_2 } from "../../data/testimonials";
import { Panel, PanelHeader, PanelTitle } from "../panel";
import { TestimonialItem } from "./testimonial-item";

export function TestimonialsMarquee() {
  return (
    <Panel id="testimonials" className="before:z-11 after:z-10">
      <PanelHeader>
        <PanelTitle>Kind Words</PanelTitle>
      </PanelHeader>

      <Marquee>
        <MarqueeFade side="left" />
        <MarqueeFade side="right" />

        <MarqueeContent>
          {TESTIMONIALS_1.sort((a, b) =>
            a.displayName.localeCompare(b.displayName)
          ).map((item) => (
            <MarqueeItem
              key={item.handle}
              className="group/testimonial mx-1.5 h-full w-60 rounded-2xl border border-zinc-200/50 bg-zinc-100/80 grayscale transition-all duration-500 hover:grayscale-0 sm:mx-2 sm:w-72 dark:border-transparent dark:bg-card/40 dark:grayscale-0"
            >
              <TestimonialItem {...item} />
            </MarqueeItem>
          ))}
        </MarqueeContent>
      </Marquee>

      <div className="relative flex h-4 w-full" />

      <Marquee>
        <MarqueeFade side="left" />
        <MarqueeFade side="right" />

        <MarqueeContent direction="right">
          {TESTIMONIALS_2.sort((a, b) =>
            a.displayName.localeCompare(b.displayName)
          ).map((item) => (
            <MarqueeItem
              key={item.handle}
              className="group/testimonial mx-1.5 h-full w-60 rounded-2xl border border-zinc-200/50 bg-zinc-100/80 grayscale transition-all duration-500 hover:grayscale-0 sm:mx-2 sm:w-72 dark:border-transparent dark:bg-card/40 dark:grayscale-0"
            >
              <TestimonialItem {...item} />
            </MarqueeItem>
          ))}
        </MarqueeContent>
      </Marquee>
    </Panel>
  );
}
