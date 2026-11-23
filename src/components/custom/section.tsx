type SectionProps = { id: string; title: string; children: React.ReactNode };
export function Section({ id, title, children }: SectionProps) {
  return (
    <section
      id={id}
      className="folio-section"
      aria-labelledby={`${id}-heading`}
    >
      <h2 id={`${id}-heading`}>{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
