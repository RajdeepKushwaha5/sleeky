import Image from "next/image";

import { TOP_CONTRIBUTIONS } from "../../data/top-contributions";

const ITEMS = [...TOP_CONTRIBUTIONS].sort((a, b) => b.count - a.count);

export function TopContributions() {
  if (ITEMS.length === 0) return null;

  return (
    <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-foreground/62 short:mt-1.5">
      mostly in
      {ITEMS.map((item) => (
        <a
          key={item.name}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex min-h-8 items-center gap-1.5 font-semibold text-foreground"
        >
          <Image
            src={item.logo}
            alt=""
            width={16}
            height={16}
            className="hop size-4 grayscale transition-[filter] group-hover:grayscale-0"
            unoptimized
          />
          {item.name}
        </a>
      ))}
    </p>
  );
}
