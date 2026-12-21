import { useEffect, useState } from 'react';

export type EffectQuality = 'low' | 'medium' | 'high';
const levels: EffectQuality[] = ['low', 'medium', 'high'];

function deviceLevel() {
  const mobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (cores <= 4 || (memory !== undefined && memory <= 2)) return 0;
  return mobile || cores < 8 || (memory !== undefined && memory <= 4) ? 1 : 2;
}

/** Адаптация по коротким замерам кадров во время взаимодействия, без постоянного мониторинга. */
export function useAdaptiveQuality(): EffectQuality {
  const [quality, setQuality] = useState<EffectQuality>(() => levels[deviceLevel()]);

  useEffect(() => {
    let ceiling = deviceLevel();
    let level = ceiling;
    let frame = 0;
    let probeAt = 0;
    let start = 0;
    let previous = 0;
    let samples = 0;
    let slowFrames = 0;
    let slowProbes = 0;
    let fastProbes = 0;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');

    const publish = (next: number) => {
      if (next === level) return;
      level = next;
      setQuality(levels[level]);
    };

    const sample = (now: number) => {
      frame = 0;
      if (document.hidden || reduced.matches) return;
      if (previous) {
        samples++;
        if (now - previous > 25) slowFrames++;
      }
      previous = now;
      if (now - start < 850 && samples < 48) {
        frame = requestAnimationFrame(sample);
        return;
      }
      const slow = samples > 0 && slowFrames / samples > .25;
      slowProbes = slow ? slowProbes + 1 : 0;
      fastProbes = slow ? 0 : fastProbes + 1;
      if (slowProbes >= 2 && level > 0) {
        publish(level - 1);
        slowProbes = 0;
      } else if (fastProbes >= 3 && level < ceiling) {
        publish(level + 1);
        fastProbes = 0;
      }
    };

    const probe = () => {
      const now = performance.now();
      if (frame || now - probeAt < 2200 || document.hidden || reduced.matches) return;
      probeAt = now;
      start = now;
      previous = samples = slowFrames = 0;
      frame = requestAnimationFrame(sample);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const resize = () => {
      ceiling = deviceLevel();
      if (level > ceiling) publish(ceiling);
    };
    const gear = document.getElementById('gear');
    const observer = gear && 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => { if (entry.isIntersecting) probe(); }, { threshold: .1 })
      : null;
    if (gear) observer?.observe(gear);
    window.addEventListener('scroll', probe, { passive: true });
    document.addEventListener('pointerdown', probe, { passive: true });
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', stop);
    reduced.addEventListener('change', stop);
    return () => {
      stop();
      observer?.disconnect();
      window.removeEventListener('scroll', probe);
      document.removeEventListener('pointerdown', probe);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', stop);
      reduced.removeEventListener('change', stop);
    };
  }, []);
  return quality;
}
