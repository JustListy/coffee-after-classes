import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { guitarModelPath } from '../data/gear';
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
    return this.state.failed ? null : this.props.children;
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

export function GuitarExperience({ quality }: { quality: EffectQuality }) {
  const element = useRef<HTMLDivElement>(null);
  const [support, setSupport] = useState<'pending' | 'yes' | 'no'>('pending');
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => setSupport('no'), []);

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

  return (
    <div className="gear-experience" ref={element} data-model-state={support === 'no' ? 'unavailable' : ready ? 'ready' : 'loading'}>
      {support === 'no' ? (
        <div className="gear-loading" role="status">3D-модель недоступна в этом браузере</div>
      ) : !ready && <div className="gear-loading" role="status"><span className="accent-dot" />Загрузка 3D-модели…</div>}
      {support === 'yes' && (
        <SceneBoundary onFailure={onFailure}>
          <Suspense fallback={null}>
            <GuitarScene visible={visible} ready={ready} quality={quality} modelPath={guitarModelPath} onReady={onReady} onFailure={onFailure} />
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  );
}
