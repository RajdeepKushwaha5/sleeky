import { TECH_STACK } from "../data/tech-stack";
import { Panel, PanelContent, PanelHeader, PanelTitle } from "./panel";

/** A place to publish, not a tool to build with. */
const ROW = TECH_STACK.filter(({ key }) => key !== "medium");

/** One lap of the row. The second lap only fills the gap behind the first. */
function Lap({ isCopy }: { isCopy?: boolean }) {
  return (
    <ul aria-hidden={isCopy}>
      {ROW.map(({ key, title, href }) => (
        <li key={key}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={title}
            data-label={title}
            tabIndex={isCopy ? -1 : undefined}
          >
            <span
              style={{ maskImage: `url(/tech-stack-icons/pixel/${key}.png)` }}
            />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Endless row of pixel logos; pauses while hovered or focused. */
export function TechStack() {
  return (
    <Panel id="stack">
      <PanelHeader>
        <PanelTitle>Stack</PanelTitle>
      </PanelHeader>

      <PanelContent>
        <div className="tech-row">
          <Lap />
          <Lap isCopy />
        </div>
      </PanelContent>
    </Panel>
  );
}
