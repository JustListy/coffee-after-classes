import { Lettering, type LetteringName } from './Lettering';

export function SectionHeading({ label, title, description, lettering }: { label: string; title: string; description?: string; lettering?: LetteringName }) {
  return (
    <div className="section-heading">
      <span className="section-label"><span className="accent-dot" />{label}</span>
      <h2>{lettering ? <Lettering name={lettering} text={title} /> : title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}
