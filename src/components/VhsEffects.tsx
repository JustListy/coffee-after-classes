import { useEffect, useRef, useState } from 'react';
import { BrandMark } from './BrandMark';
import { useAnalogSignal } from '../hooks/useAnalogSignal';
import type { EffectQuality } from '../hooks/useAdaptiveQuality';

const introKey = 'kpp:intro';

export function VhsLayer({ quality }: { quality: EffectQuality }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useAnalogSignal(canvas, quality);
  return <div className="vhs-layer" aria-hidden="true"><span className="vhs-static-grain" /><canvas ref={canvas} className="analog-signal" /></div>;
}

export function TapeIntro({ enabled }: { enabled: boolean }) {
  const [visible, setVisible] = useState(() => {
    if (!enabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try { return sessionStorage.getItem(introKey) !== 'seen'; }
    catch { return false; }
  });
  useEffect(() => {
    if (!visible) return;
    try { sessionStorage.setItem(introKey, 'seen'); } catch { /* Storage can be unavailable. */ }
    const timer = window.setTimeout(() => setVisible(false), 1300);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return visible && enabled ? (
    <div className="tape-intro" aria-hidden="true">
      <span className="intro-no-signal">NO SIGNAL</span>
      <span className="intro-play">PLAY <span className="play-symbol" /></span>
      <div className="intro-mark"><BrandMark /></div>
      <div className="intro-tracking" />
    </div>
  ) : null;
}

export function CustomCursor() {
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    let position = { x: 0, y: 0 };
    let target: Element | null = null;
    let lastTarget: Element | null = null;
    let visible = false;
    const hide = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      target = lastTarget = null;
      if (!visible) return;
      visible = false;
      document.documentElement.classList.remove('custom-pointer');
      element.current?.removeAttribute('data-visible');
    };
    const draw = () => {
      frame = 0;
      const cursor = element.current;
      if (!cursor || !target) return;
      if (target !== lastTarget || !visible) {
        lastTarget = target;
        if (target.closest('input, textarea, select, video, iframe, [contenteditable], dialog, :disabled') ||
          (target.closest('p, dd, dt') && !target.closest('a, button'))) {
          hide();
          return;
        }
        const label = target.closest<HTMLElement>('[data-cursor]')?.dataset.cursor ?? '';
        const mode = label || (target.closest('a, button, [tabindex="0"]') ? 'link' : 'normal');
        if (cursor.dataset.mode !== mode) cursor.dataset.mode = mode;
        if (!visible) {
          visible = true;
          cursor.dataset.visible = 'true';
          document.documentElement.classList.add('custom-pointer');
        }
      }
      cursor.style.transform = `translate3d(${position.x}px, ${position.y}px, 0)`;
    };
    const move = (event: PointerEvent) => {
      if (!query.matches || event.pointerType !== 'mouse' || document.hidden || !(event.target instanceof Element)) {
        hide();
        return;
      }
      target = event.target;
      position = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(draw);
    };
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('scroll', hide, { passive: true });
    window.addEventListener('blur', hide);
    document.addEventListener('visibilitychange', hide);
    query.addEventListener('change', hide);
    return () => {
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
      window.removeEventListener('scroll', hide);
      window.removeEventListener('blur', hide);
      document.removeEventListener('visibilitychange', hide);
      query.removeEventListener('change', hide);
      hide();
    };
  }, []);
  return <div ref={element} className="custom-cursor" aria-hidden="true"><span /></div>;
}
