import Image from "next/image";

/**
 * Pixel scene for a project, drawn by scripts/pixel-project-art.mjs. Projects
 * shown on the homepage need a scene there.
 */
export function ProjectArt({ id }: { id: string }) {
  const scene = (theme: "light" | "dark", visibility: string) => (
    <Image
      src={`/images/projects/pixel/${id}-${theme}.png`}
      alt=""
      width={144}
      height={108}
      unoptimized
      className={visibility}
    />
  );

  return (
    <div className="w-32 shrink-0 transition-transform duration-150 ease-[steps(2)] select-none group-hover/project:-translate-y-1 sm:w-36">
      {scene("light", "dark:hidden")}
      {scene("dark", "hidden dark:block")}
    </div>
  );
}
