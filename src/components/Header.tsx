import { useEffect, useState } from 'react';
import { Icon } from './Icon';
import { BrandMark } from './BrandMark';

const links = [
  ['about', 'Обо мне'], ['demos', 'Демки'], ['gear', 'Гитара'],
  ['covers', 'Каверы'], ['gallery', 'Фотоархив'],
];

export function Header({ vhsEnabled, onVhsToggle }: { vhsEnabled: boolean; onVhsToggle: () => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');

  useEffect(() => {
    const sections = ['home', ...links.map(([id]) => id)]
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);
    if (!('IntersectionObserver' in window)) return;
    const visible = new Set<Element>();
    let observer: IntersectionObserver | null = null;
    let timer = 0;
    const observe = () => {
      observer?.disconnect();
      visible.clear();
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        const current = sections.filter((section) => visible.has(section)).at(-1);
        if (current) setActive(current.id);
      }, { rootMargin: `0px 0px -${Math.round(innerHeight * .65)}px 0px` });
      sections.forEach((section) => observer?.observe(section));
    };
    const resize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(observe, 150);
    };
    observe();
    window.addEventListener('resize', resize, { passive: true });
    return () => {
      observer?.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener('resize', resize);
    };
  }, []);
  return (
    <header className="header" onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false); }}>
      <div className="scroll-progress" />
      <a className="wordmark" href="#home" aria-label="Кофе после пар — на главную" onClick={() => setOpen(false)}>
        <BrandMark />
        <span>КОФЕ ПОСЛЕ ПАР</span>
      </a>
      <nav id="main-nav" className={open ? 'nav is-open' : 'nav'} aria-label="Основная навигация">
        {links.map(([id, label]) => <a href={`#${id}`} key={id} aria-current={active === id ? "location" : undefined} onClick={() => setOpen(false)}>{label}</a>)}
      </nav>
      <div className="header-tools">
        <button type="button" className="vhs-toggle" aria-label="VHS-эффект" aria-pressed={vhsEnabled} onClick={onVhsToggle}><span className="vhs-light" /><span>VHS {vhsEnabled ? 'ON' : 'OFF'}</span></button>
        <button className="menu-toggle icon-button" aria-label={open ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </div>
    </header>
  );
}
