/** Homepage screens, in order. Each one fills the viewport. */
export const SCREENS = [
  { id: "intro", label: "intro" },
  { id: "work", label: "work" },
  { id: "builds", label: "projects" },
  { id: "toolkit", label: "stack" },
  { id: "open-source", label: "open source" },
  { id: "writing", label: "writing" },
  { id: "honors", label: "awards" },
] as const;

export type ScreenId = (typeof SCREENS)[number]["id"];
