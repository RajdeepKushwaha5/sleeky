/** Title and one quiet line, matching the homepage sections. */
export function PageHeader({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <header className="mt-6 mb-8">
      <h1 className="font-serif text-[clamp(1.9rem,7vw,2.375rem)] leading-[1.15] font-semibold tracking-[-0.02em]">
        {title}
      </h1>
      <p className="mt-1.5 text-[15px] text-foreground/62">{children}</p>
    </header>
  );
}
