import { useEffect, type RefObject } from 'react';
import type { EffectQuality } from './useAdaptiveQuality';
import { asset } from '../data/assets';

interface Dust {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  opacity: number;
  red: boolean;
}

interface CursorDust {
  x: number;
  y: number;
  expires: number;
}

const settings = {
  high: { scale: .46, interval: 42, dust: 25, trail: 10 },
  medium: { scale: .36, interval: 62, dust: 14, trail: 6 },
  low: { scale: .28, interval: 83, dust: 8, trail: 4 },
};

/** Статическое зерно находится в CSS. Canvas работает только во время
 * движения или редкого tracking, а переменные меняются в видимых секциях. */
export function useAnalogSignal(canvasRef: RefObject<HTMLCanvasElement | null>, quality: EffectQuality) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const shell = canvas?.closest<HTMLElement>('.site-shell');
    const context = canvas?.getContext('2d');
    if (!canvas || !shell || !context) return;

    const config = settings[quality];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = matchMedia('(pointer: coarse)');
    const scopes = Array.from(shell.querySelectorAll<HTMLElement>('.hero, .section, .film-break, .footer'));
    const visible = new Set<HTMLElement>();
    const lastValues = new Map<HTMLElement, string>();
    let pointerScope: HTMLElement | null = null;
    let frame = 0;
    let timer = 0;
    let trackingTimer = 0;
    let resizeTimer = 0;
    let width = 1;
    let height = 1;
    let previousDraw = 0;
    let previousScroll = scrollY;
    let scrollTime = performance.now();
    let scrollEnergy = 0;
    let pointerEnergy = 0;
    let pointerX = 0;
    let pointerY = 0;
    let pointerTime = 0;
    let trailTime = 0;
    let signedShift = 1;
    let trackingStart = -10000;
    let trackingPosition = 0;
    let particles: Dust[] = [];
    const trail: CursorDust[] = [];
    let burn: CanvasGradient | null = null;
    let pattern: CanvasPattern | null = null;
    const texture = new Image();
    texture.onload = () => { pattern = context.createPattern(texture, 'repeat'); };
    texture.src = asset('textures/signal-grain.png');

    const clearScope = (scope: HTMLElement) => {
      delete scope.dataset.signalActive;
      scope.style.removeProperty('--signal-energy');
      scope.style.removeProperty('--echo-strength');
      scope.style.removeProperty('--signal-offset');
      lastValues.delete(scope);
    };

    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver((entries) => {
          for (const entry of entries) {
            const scope = entry.target as HTMLElement;
            if (entry.isIntersecting) visible.add(scope);
            else {
              visible.delete(scope);
              if (lastValues.has(scope)) clearScope(scope);
              if (pointerScope === scope) pointerScope = null;
            }
          }
        })
      : null;
    scopes.forEach((scope) => {
      if (observer) observer.observe(scope);
      else visible.add(scope);
    });

    const resize = () => {
      const scale = Math.min(config.scale, 760 / innerWidth, 460 / innerHeight);
      const w = Math.max(1, Math.round(innerWidth * scale));
      const h = Math.max(1, Math.round(innerHeight * scale));
      if (w === width && h === height) return;
      width = canvas.width = w;
      height = canvas.height = h;
      particles = Array.from({ length: config.dust }, () => ({
        x: Math.random() * width, y: Math.random() * height,
        size: .45 + Math.random() * 1.35, vx: (Math.random() - .5) * .24,
        vy: (Math.random() - .5) * .3, opacity: .14 + Math.random() * .27,
        red: Math.random() < .14,
      }));
      trail.length = 0;
      burn = context.createLinearGradient(0, 0, width * .22, height * .45);
      burn.addColorStop(0, 'rgba(139,27,25,.75)');
      burn.addColorStop(.32, 'rgba(106,27,14,.3)');
      burn.addColorStop(1, 'rgba(68,16,10,0)');
    };
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 120);
    };

    const updateScopes = (energy: number) => {
      for (const scope of visible) {
        const echo = Math.max(scope === pointerScope ? pointerEnergy : 0, scrollEnergy * .62);
        // Курсор сдвигает только отпечаток под ним, прокрутка — все видимые.
        const localEnergy = scope === pointerScope ? energy : scrollEnergy;
        if (localEnergy < .025 && echo < .025) {
          if (lastValues.has(scope)) clearScope(scope);
          continue;
        }
        const value = localEnergy.toFixed(1);
        const feedback = echo.toFixed(1);
        const shift = signedShift * Math.round(localEnergy * (mobile.matches ? 3 : 5)) + 'px';
        const values = [value, feedback, shift].join('/');
        if (values === lastValues.get(scope)) continue;
        lastValues.set(scope, values);
        if (!scope.dataset.signalActive) scope.dataset.signalActive = 'true';
        scope.style.setProperty('--signal-energy', value);
        scope.style.setProperty('--echo-strength', feedback);
        scope.style.setProperty('--signal-offset', shift);
      }
    };

    const blocked = () => document.hidden || motion.matches;
    const wake = () => {
      if (!frame && !timer && !blocked()) {
        previousDraw = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };
    const scroll = () => {
      if (blocked()) return;
      const now = performance.now();
      const delta = scrollY - previousScroll;
      scrollEnergy = Math.max(scrollEnergy, Math.min(1, Math.abs(delta) / Math.max(now - scrollTime, 12) / 2.5));
      if (delta) signedShift = Math.sign(delta);
      previousScroll = scrollY;
      scrollTime = now;
      if (scrollEnergy > .025) wake();
    };
    const pointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || blocked()) return;
      const now = performance.now();
      if (now - pointerTime < 12) return;
      const distance = Math.hypot(event.clientX - pointerX, event.clientY - pointerY);
      const elapsed = now - pointerTime;
      const speed = elapsed < 170 ? Math.min(1, distance / Math.max(elapsed, 12) / 1.8) : 0;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('button, a, input, video, [role="dialog"]')) {
        pointerTime = 0;
        return;
      }
      if (speed > .08 && target?.closest('.hero, [data-echo]')) {
        pointerScope = target.closest<HTMLElement>('.hero, .section');
        pointerEnergy = Math.max(pointerEnergy, speed * .9);
        if (distance > 2) signedShift = Math.sign(event.clientX - pointerX) || signedShift;
      }
      if (!mobile.matches && speed > .4 && now - trailTime > 45) {
        trailTime = now;
        trail.push({ x: event.clientX / innerWidth * width, y: event.clientY / innerHeight * height, expires: now + 310 });
        if (trail.length > config.trail) trail.shift();
      }
      pointerX = event.clientX;
      pointerY = event.clientY;
      pointerTime = now;
      if (pointerEnergy > .025 || trail.length) wake();
    };

    const draw = (now: number) => {
      frame = 0;
      if (blocked()) { stop(); return; }
      const dt = Math.max(.2, Math.min((now - previousDraw) / 42, 4));
      previousDraw = now;
      scrollEnergy *= Math.pow(.78, dt);
      pointerEnergy *= Math.pow(.73, dt);
      if (scrollEnergy < .025) scrollEnergy = 0;
      if (pointerEnergy < .025) pointerEnergy = 0;
      const energy = Math.max(scrollEnergy, pointerEnergy * .4);
      updateScopes(energy);
      for (let i = trail.length - 1; i >= 0; i--) {
        if (trail[i].expires <= now) trail.splice(i, 1);
      }
      const tracking = (now - trackingStart) / 820;
      const trackingEnergy = tracking >= 0 && tracking < 1 ? Math.sin(tracking * Math.PI) * .65 : 0;
      const disruption = Math.max(energy * .8, trackingEnergy);
      const active = energy > 0 || pointerEnergy > 0 || trail.length > 0 || (tracking >= 0 && tracking < 1);
      if (!active) {
        if (canvas.dataset.active) {
          context.clearRect(0, 0, width, height);
          delete canvas.dataset.active;
        }
        return;
      }

      if (!canvas.dataset.active) canvas.dataset.active = 'true';
      context.clearRect(0, 0, width, height);
      for (const dust of particles) {
        dust.x = (dust.x + dust.vx * dt + width) % width;
        dust.y = (dust.y + dust.vy * dt + height) % height;
        context.globalAlpha = dust.opacity;
        context.fillStyle = dust.red ? '#a32631' : '#e7d6b9';
        context.fillRect(dust.x, dust.y, dust.size, dust.size * 1.5);
      }
      for (const particle of trail) {
        context.globalAlpha = Math.min(1, (particle.expires - now) / 310) * .42;
        context.fillStyle = '#cf6068';
        context.fillRect(particle.x, particle.y, 1.4, 1.1);
      }
      if (disruption > .04) {
        const top = (trackingPosition + Math.max(0, Math.min(1, tracking)) * .21) * height;
        const bandHeight = Math.max(3, height * (.014 + disruption * .032));
        context.globalAlpha = .14 * disruption;
        context.fillStyle = '#ddd4c5';
        context.fillRect(0, top, width, 1.5);
        context.fillStyle = '#b62e3a';
        context.fillRect(width * .01, top + 2, width * .98, 1);
        context.fillStyle = '#7799a7';
        context.fillRect(0, top - 1, width * .86, 1);
        if (pattern) {
          context.globalAlpha = .28 * disruption;
          context.fillStyle = pattern;
          context.fillRect(0, top, width, bandHeight);
        }
      }
      if (burn && scrollEnergy > .04) {
        context.globalAlpha = scrollEnergy * .14;
        context.fillStyle = burn;
        context.fillRect(0, 0, width * .48, height);
      }
      context.globalAlpha = 1;
      timer = window.setTimeout(() => {
        timer = 0;
        frame = requestAnimationFrame(draw);
      }, config.interval);
    };

    const armTracking = () => {
      window.clearTimeout(trackingTimer);
      if (blocked()) return;
      trackingTimer = window.setTimeout(() => {
        if (blocked()) return;
        trackingStart = performance.now();
        trackingPosition = Math.random() * .72;
        wake();
        armTracking();
      }, 6500 + Math.random() * 6500);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.clearTimeout(trackingTimer);
      frame = timer = trackingTimer = 0;
      scrollEnergy = pointerEnergy = 0;
      trackingStart = -10000;
      trail.length = 0;
      pointerScope = null;
      for (const scope of lastValues.keys()) clearScope(scope);
      if (canvas.dataset.active) {
        context.clearRect(0, 0, width, height);
        delete canvas.dataset.active;
      }
    };
    const syncMotion = () => {
      stop();
      shell.dataset.motionPaused = String(blocked());
      previousScroll = scrollY;
      scrollTime = performance.now();
      armTracking();
    };

    resize();
    syncMotion();
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('scroll', scroll, { passive: true });
    document.addEventListener('pointermove', pointer, { passive: true });
    document.addEventListener('visibilitychange', syncMotion);
    motion.addEventListener('change', syncMotion);
    return () => {
      stop();
      window.clearTimeout(resizeTimer);
      observer?.disconnect();
      texture.onload = null;
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', scroll);
      document.removeEventListener('pointermove', pointer);
      document.removeEventListener('visibilitychange', syncMotion);
      motion.removeEventListener('change', syncMotion);
      delete shell.dataset.motionPaused;
    };
  }, [canvasRef, quality]);
}
