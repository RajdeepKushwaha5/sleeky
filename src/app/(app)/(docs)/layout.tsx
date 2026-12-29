import { PixelLandscape } from "@/features/landscape/components/pixel-landscape";

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PixelLandscape scene="writing" />
      <div className="mx-auto md:max-w-3xl">{children}</div>
    </>
  );
}
