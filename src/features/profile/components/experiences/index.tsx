import { EXPERIENCES } from "../../data/experiences";
import { Panel, PanelHeader, PanelNote, PanelTitle } from "../panel";
import { ExperienceItem } from "./experience-item";

export function Experiences() {
  return (
    <Panel id="experience">
      <PanelHeader>
        <PanelTitle>Experience</PanelTitle>
        <PanelNote>where I&apos;ve worked</PanelNote>
      </PanelHeader>

      <div>
        {EXPERIENCES.map((experience) => (
          <ExperienceItem key={experience.id} experience={experience} />
        ))}
      </div>
    </Panel>
  );
}
