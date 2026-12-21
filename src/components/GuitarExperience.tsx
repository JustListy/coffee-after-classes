import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { GuitarPresentation } from './GuitarPresentation';
import { gearPhotos, guitarModelPath } from '../data/gear';
import { asset } from '../data/assets';
import type { EffectQuality } from '../hooks/useAdaptiveQuality';
import '../styles/guitar.css';

const GuitarScene = lazy(() => import('./guitar/GuitarScene'));

class SceneBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? <p role="status">Переключаемся на фотографии…</p> : this.props.children;
  }
}

function supportsWebGL() {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    if (!context) return false;
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function LoadingPreview() {
  return (
    <div className="gear-photo-backdrop" role="status">
      <img src={asset(gearPhotos[0].src)} alt="" loading="lazy" />
      <span className="gear-fallback-note">Подготовка 3D-презентации…</span>
    </div>
  );
}

export function GuitarExperience({ quality }: { quality: EffectQuality }) {
  const element = useRef<HTMLDivElement>(null);
  const [support, setSupport] = useState<'pending' | 'yes' | 'no'>('pending');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = element.current;
    if (!node) return;
    const detect = () => setSupport(supportsWebGL() ? 'yes' : 'no');
    if (!('IntersectionObserver' in window)) {
      const frame = requestAnimationFrame(() => { detect(); setVisible(true); });
      return () => cancelAnimationFrame(frame);
    }
    const nearObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        detect();
        nearObserver.disconnect();
      }
    }, { rootMargin: '280px' });
    let withinViewport = false;
    const update = () => setVisible(withinViewport && !document.hidden);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      withinViewport = entry.isIntersecting;
      update();
    }, { threshold: .02 });
    nearObserver.observe(node);
    visibilityObserver.observe(node);
    document.addEventListener('visibilitychange', update);
    return () => {
      nearObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  const usePhotos = support !== 'yes';

  return (
    <div className="gear-experience" ref={element}>
      <GuitarPresentation photos={gearPhotos} backdrop={usePhotos} />
      {support === 'no' ? <span className="gear-fallback-note" role="status">Фотопрезентация · 3D недоступно</span> : support === 'yes' && (
        <SceneBoundary onFailure={() => setSupport('no')}>
          <Suspense fallback={<LoadingPreview />}>
            <GuitarScene visible={visible} quality={quality} modelPath={guitarModelPath} onFailure={() => setSupport('no')} />
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  );
}
