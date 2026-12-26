import { SectionHeading } from '../components/SectionHeading';
import { GuitarExperience } from '../components/GuitarExperience';
import { guitarDescription } from '../data/gear';
import type { EffectQuality } from '../hooks/useAdaptiveQuality';

export function Gear({ quality }: { quality: EffectQuality }) {
  return (
    <section id="gear" className="gear section" data-reveal>
      <GuitarExperience quality={quality} />
      <div className="container gear-grid">
        <div className="gear-copy">
          <SectionHeading label="Гитара" title="Источник шума" lettering="gear" />
          <p className="gear-description">{guitarDescription}</p>
        </div>
      </div>
    </section>
  );
}
