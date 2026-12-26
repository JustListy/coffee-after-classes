import { useEffect, useEffectEvent } from 'react';

export function useScrollEffects(vhs: boolean) {
  const signalEnabled = useEffectEvent(() => vhs);
  useEffect(() => {
    const progress = document.querySelector<HTMLElement>('.scroll-progress');
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    const hero = document.querySelector<HTMLElement>('.hero');
    const shell = hero?.closest<HTMLElement>('.site-shell');
    const portrait = hero?.querySelector<HTMLElement>('.hero-photo > img:not(.photo-echo)');
    const footer = document.querySelector<HTMLElement>('.footer');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver((entries) => {
          for (const entry of entries) {
            const section = entry.target as HTMLElement;
            section.dataset.inView = String(entry.isIntersecting);
            if (entry.isIntersecting) section.classList.add('is-visible');
          }
        }, { threshold: 0.05 })
      : null;
    if (observer) sections.forEach((section) => {
      if (!reduced.matches) section.classList.add('will-reveal');
      observer.observe(section);
    });
    if (footer) observer?.observe(footer);
    if (hero) observer?.observe(hero);

    // Прямые ссылки работают после появления React-разделов и загрузки шрифтов.
    const initialHash = window.location.hash;
    let anchorFrame = 0;
    let disposed = false;
    if (initialHash) {
      document.fonts.ready.then(() => {
        if (disposed || window.location.hash !== initialHash) return;
        anchorFrame = requestAnimationFrame(() => {
          if (window.scrollY !== 0) return;
          document.getElementById(initialHash.slice(1))?.scrollIntoView({ behavior: 'instant', block: 'start' });
        });
      });
    }

    let frame = 0;
    let maxScroll = 0;
    let heroHeight = 0;
    let heroTop = 0;
    let heroWidth = 1;
    let heroLeft = 0;
    let pointerX = 0;
    let pointerY = 0;
    let progressValue = '';
    let portraitValue = '';
    const update = () => {
      frame = 0;
      if (document.hidden) return;
      const scroll = scrollY;
      const value = maxScroll > 0 ? Math.min(1, Math.max(0, scroll / maxScroll)).toFixed(4) : '0';
      if (progress && value !== progressValue) {
        progressValue = value;
        progress.style.transform = `scaleX(${value})`;
      }
      if (!portrait || scroll > heroTop + heroHeight) return;
      const transform = reduced.matches || !signalEnabled() ? 'none' :
        `translate3d(${pointerX.toFixed(1)}px,${(pointerY + Math.min(Math.max(0, scroll - heroTop) * .025, 19)).toFixed(1)}px,0) scale(1.035)`;
      if (transform !== portraitValue) {
        portraitValue = transform;
        portrait.style.transform = transform;
      }
    };
    const schedule = () => { if (!frame && !document.hidden) frame = requestAnimationFrame(update); };
    const resize = () => {
      maxScroll = document.documentElement.scrollHeight - innerHeight;
      if (hero) {
        const bounds = hero.getBoundingClientRect();
        heroHeight = bounds.height;
        heroWidth = bounds.width || 1;
        heroTop = bounds.top + scrollY;
        heroLeft = bounds.left;
      }
      schedule();
    };
    const movePortrait = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || reduced.matches || !signalEnabled()) return;
      pointerX = ((event.clientX - heroLeft) / heroWidth - .5) * 12;
      pointerY = ((event.clientY - heroTop + scrollY) / Math.max(1, heroHeight) - .5) * 8;
      schedule();
    };
    const leavePortrait = () => { pointerX = pointerY = 0; schedule(); };
    const visibility = () => {
      if (shell) shell.dataset.pageHidden = String(document.hidden);
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else resize();
    };
    const sizes = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    sizes?.observe(document.body);
    if (hero) sizes?.observe(hero);
    visibility();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', resize, { passive: true });
    hero?.addEventListener('pointermove', movePortrait, { passive: true });
    hero?.addEventListener('pointerleave', leavePortrait);
    document.addEventListener('visibilitychange', visibility);
    reduced.addEventListener('change', leavePortrait);
    return () => {
      disposed = true;
      cancelAnimationFrame(anchorFrame);
      cancelAnimationFrame(frame);
      observer?.disconnect();
      sizes?.disconnect();
      sections.forEach((section) => {
        section.classList.remove('will-reveal');
        delete section.dataset.inView;
      });
      if (footer) delete footer.dataset.inView;
      if (hero) delete hero.dataset.inView;
      if (shell) delete shell.dataset.pageHidden;
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', resize);
      hero?.removeEventListener('pointermove', movePortrait);
      hero?.removeEventListener('pointerleave', leavePortrait);
      document.removeEventListener('visibilitychange', visibility);
      reduced.removeEventListener('change', leavePortrait);
      portrait?.style.removeProperty('transform');
      progress?.style.removeProperty('transform');
    };
  }, []);
}
