import { listenLabel } from '../data/tracks';
import { Icon } from '../components/Icon';
import { BrandMark } from '../components/BrandMark';
import { Lettering } from '../components/Lettering';
import { PhotoEcho } from '../components/PhotoEcho';
import { artist } from '../data/artist';
import { asset } from '../data/assets';

export function Hero({ onListen, onWatch }: { onListen: () => void; onWatch: () => void }) {
  return (
    <section id="home" className="hero">
      <div className="hero-photo" data-echo>
        <PhotoEcho src={asset('images/xerox/hero.jpg')} srcSet={`${asset('images/xerox/hero-small.jpg')} 900w, ${asset('images/xerox/hero.jpg')} 1500w`} sizes="(max-width: 760px) 94vw, 63vw" alt="Чёрно-белый портрет Владислава в оформлении рваного плаката" fetchPriority="high" width={1500} height={1127} />
      </div>
      <div className="hero-paper" aria-hidden="true" />
      <div className="hero-content">
        <div className="hero-kicker"><span className="accent-dot" /> Независимый музыкальный проект</div>
        <h1><Lettering name="title" text={artist.alias} /></h1>
        <div className="hero-caption">
          <span className="hero-name">{artist.name}</span>
          <span>{artist.description}</span>
        </div>
        <div className="hero-actions">
          <button type="button" className="button button-primary" data-cursor="PLAY" onClick={onListen}>{listenLabel} <Icon name="arrow-up-right" /></button>
          <button type="button" className="button button-outline" data-cursor="WATCH" onClick={onWatch}>Смотреть кавер <Icon name="arrow-up-right" /></button>
        </div>
      </div>
      <div className="hero-stamp" aria-hidden="true"><BrandMark /></div>
      <span className="portrait-note" aria-hidden="true">RAW RECORDING / Ч·Б</span>
      <span className="hero-ink" aria-hidden="true">ШУМ — НЕ ОШИБКА</span>
      <div className="hero-footer">
        <a href="#about" className="scroll-link"><Icon name="arrow-down" /> Листай вниз</a>
        <span className="hero-credit">ГИТАРА / GRUNGE / ALTERNATIVE</span>
      </div>
    </section>
  );
}
