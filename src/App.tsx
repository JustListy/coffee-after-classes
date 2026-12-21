import { Header } from './components/Header';
import { Hero } from './sections/Hero';
import { About } from './sections/About';
import { Demos, Covers } from './sections/Media';
import { Gear } from './sections/Gear';
import { Gallery } from './sections/Gallery';
import { Footer } from './sections/Footer';
import { asset } from './data/assets';
import { useScrollEffects } from './hooks/useScrollEffects';
import { useVhs } from './hooks/useVhs';
import { useAdaptiveQuality } from './hooks/useAdaptiveQuality';
import { VhsLayer, TapeIntro, CustomCursor } from './components/VhsEffects';
import './styles/vhs.css';

export default function App() {
  useScrollEffects();
  const vhs = useVhs();
  const quality = useAdaptiveQuality();
  return (
    <div className="site-shell" data-vhs={vhs.enabled ? "on" : "off"} data-quality={quality}>
      <a className="skip-link" href="#main">К содержимому</a>
      <Header vhsEnabled={vhs.enabled} onVhsToggle={vhs.toggle} />
      <main id="main">
        <Hero />
        <About />
        <div className="film-break" aria-hidden="true"><img src={asset('images/xerox/details.jpg')} srcSet={`${asset('images/xerox/details-small.jpg')} 640w, ${asset('images/xerox/details.jpg')} 900w`} sizes="100vw" loading="lazy" decoding="async" alt="" /><span>СЫРОЙ ЗВУК</span></div>
        <Demos />
        <Gear quality={quality} />
        <Covers />
        <Gallery />
      </main>
      <Footer />
      {vhs.enabled && <VhsLayer quality={quality} />}
      <TapeIntro enabled={vhs.enabled} />
      <CustomCursor />
    </div>
  );
}
