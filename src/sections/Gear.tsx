import { SectionHeading } from '../components/SectionHeading';
import { GuitarExperience } from '../components/GuitarExperience';
import type { EffectQuality } from '../hooks/useAdaptiveQuality';

export function Gear({ quality }: { quality: EffectQuality }) {
  return (
    <section id="gear" className="gear section" data-reveal>
      <GuitarExperience quality={quality} />
      <div className="container gear-grid">
        <div className="gear-copy">
          <SectionHeading label="Гитара" title="Источник шума" lettering="gear" />
          <p className="gear-description">Электрогитара с кремовым корпусом, светлым деревянным грифом и чёрной фурнитурой.</p>
          <dl className="artist-facts gear-facts">
            <div><dt>Конфигурация</dt><dd>6 струн / 2 звукоснимателя</dd></div>
            <div><dt>Цвет</dt><dd><span className="color-swatch" /> Кремовый</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}
