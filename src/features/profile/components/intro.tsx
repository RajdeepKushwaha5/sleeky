import { PixelIcon, type PixelIconName } from "@/components/pixel-icon";

import { INTRO_LINKS } from "../data/intro";
import { USER } from "../data/user";

/** Words that carry a sentence, optionally led by a small pixel icon. */
function Key({
  icon,
  children,
}: {
  icon?: PixelIconName;
  children: React.ReactNode;
}) {
  return (
    <strong>
      {icon && <PixelIcon name={icon} />}
      {children}
    </strong>
  );
}

/** Opening screen: who, what, and where to find me. */
export function Intro() {
  return (
    <section id="about" className="intro">
      <h1>{USER.displayName}</h1>
      <p className="intro-role">
        full stack developer &amp; AI engineer · india ·{" "}
        <span className="whitespace-nowrap text-emerald-700 dark:text-emerald-400">
          open to work
        </span>
      </p>

      <div className="intro-bio">
        <p>
          Final-year CS student. Competitive programming got me into this:{" "}
          <Key icon="knight">Expert on Codeforces</Key>, Knight on LeetCode,
          4-star on CodeChef. The habit of thinking a problem through before
          writing any code has stuck.
        </p>
        <p>
          On the <Key icon="chip">AI side</Key>, I&apos;ve built{" "}
          <Key>GPT&#8209;2</Key>, <Key>Llama 3.2</Key>, <Key>Qwen3 MoE</Key>,
          and <Key>Gemma 3</Key> from scratch in PyTorch, and I work on KV cache
          compression, fast inference with Triton kernels, and agentic systems.
        </p>
        <p>
          On the <Key icon="window">web side</Key>, I use React, Next.js,
          Node.js, Python, and PostgreSQL, and I care about the details most
          people skip.
        </p>
        <p>
          I&apos;ve won prizes at <Key icon="trophy">eleven hackathons</Key>,
          including the PayPal AI Hackathon, GitAgent, and The Hangover by
          WeMakeDevs and Cognee.
        </p>
      </div>

      <ul className="intro-links">
        {INTRO_LINKS.map(({ label, icon, href }) => (
          <li key={label}>
            <a
              href={href}
              aria-label={label}
              data-label={label.toLowerCase()}
              {...(href.startsWith("https") && {
                target: "_blank",
                rel: "noopener noreferrer",
              })}
            >
              <PixelIcon name={icon} />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
