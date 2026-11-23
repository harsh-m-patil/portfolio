type SectionProps = {
  id: string;
  title: string;
  count?: number;
  children: React.ReactNode;
};
export function Section({ id, title, count, children }: SectionProps) {
  return (
    <section
      id={id}
      className="folio-section"
      aria-labelledby={`${id}-heading`}
    >
      <h2 id={`${id}-heading`}>
        {title}
        {count !== undefined && <sup>({count})</sup>}
      </h2>
      <div className="section-body">{children}</div>
    </section>
  );
}
