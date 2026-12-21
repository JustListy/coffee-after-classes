import { useState } from 'react';
import { SectionHeading } from '../components/SectionHeading';
import { Icon } from '../components/Icon';
import { Lightbox } from '../components/Lightbox';
import { visiblePhotographs as photographs } from '../data/gallery';
import { asset } from '../data/assets';
import { PhotoEcho } from '../components/PhotoEcho';

export function Gallery() {
  const [active, setActive] = useState<number | null>(null);
  const countForm = new Intl.PluralRules('ru').select(photographs.length);
  const countLabel = countForm === 'one' ? 'кадр' : countForm === 'few' ? 'кадра' : 'кадров';
  return (
    <section id="gallery" className="section gallery container" data-reveal>
      <div className="gallery-heading">
        <SectionHeading label="Фотоархив" title="Вне кадра" lettering="gallery" />
        <span className="gallery-count">{photographs.length} {countLabel}</span>
      </div>
      <div className="gallery-grid">
        {photographs.map((photo, index) => (
          <figure key={photo.src} className={`gallery-item ${photo.layout ?? ''}`} data-slot={photo.slot}>
            <button className="gallery-image" data-echo data-cursor="VIEW" onClick={() => setActive(index)} aria-label={`Открыть фото: ${photo.caption}`}>
              <PhotoEcho src={asset(photo.preview ?? photo.src)} srcSet={photo.preview && photo.previewSmall && photo.previewWidth ? `${asset(photo.previewSmall)} 640w, ${asset(photo.preview)} ${photo.previewWidth}w` : undefined} sizes="(max-width: 760px) 44vw, (max-width: 1600px) 38vw, 520px" alt={photo.alt} loading="lazy" />
              <span className="gallery-expand"><Icon name="expand" /></span>
            </button>
            <figcaption><span>{String(index + 1).padStart(2, '0')}</span><span>{photo.caption}</span></figcaption>
          </figure>
        ))}
      </div>
      {active !== null && <Lightbox photos={photographs} initialIndex={active} onClose={() => setActive(null)} />}
    </section>
  );
}
