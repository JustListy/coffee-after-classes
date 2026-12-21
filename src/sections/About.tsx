import { SectionHeading } from '../components/SectionHeading';
import { artist } from '../data/artist';
import { asset } from '../data/assets';
import { PhotoEcho } from '../components/PhotoEcho';

export function About() {
  return (
    <section className="section about container" id="about" data-reveal>
      <figure className="about-photo">
        <div className="about-image" data-echo><PhotoEcho src={asset('images/xerox/autoportrait.jpg')} srcSet={`${asset('images/xerox/autoportrait-small.jpg')} 680w, ${asset('images/xerox/autoportrait.jpg')} 900w`} sizes="(max-width: 760px) 82vw, 475px" loading="lazy" alt="Владислав фотографирует себя на цифровую камеру" width={900} height={1200} /></div>
        <figcaption><span>ЛИЧНЫЙ АРХИВ</span><span className="handwritten">автопортрет</span></figcaption>
      </figure>
      <div className="about-content">
        <SectionHeading label="Обо мне" title="Кто за этим шумом?" lettering="about" />
        <p className="about-bio">{artist.bio}</p>
        <dl className="artist-facts">
          <div><dt>Инструмент</dt><dd>{artist.instrument}</dd></div>
          <div><dt>Жанр</dt><dd>{artist.genre}</dd></div>
          <div><dt>Музыкальные ориентиры</dt><dd>{artist.influences}</dd></div>
        </dl>
      </div>
    </section>
  );
}
