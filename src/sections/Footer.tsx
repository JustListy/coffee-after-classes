import { listenLabel } from '../data/tracks';
import { Icon } from '../components/Icon';
import { BrandMark } from '../components/BrandMark';
import { Lettering } from '../components/Lettering';
import { socials } from '../data/socials';

export function Footer() {
  return (
    <footer className="footer" id="contacts">
      <div className="container">
        {socials.length > 0 && <div className="socials"><h2>На связи</h2><div>{socials.map((social) => <a key={social.href} href={social.href}>{social.label} <Icon name="arrow-up-right" /></a>)}</div></div>}
        <div className="footer-top"><span className="footer-timecode">VHS / --:--:--</span><a href="#home">Наверх <Icon name="arrow-up-right" /></a></div>
        <div className="footer-end"><span className="footer-end-label">END OF TAPE</span><BrandMark /><p className="footer-title"><Lettering name="footer" text="КОФЕ ПОСЛЕ ПАР" /><span>.</span></p></div>
        <nav className="footer-media" aria-label="Вернуться к музыке"><a href="#demos">{listenLabel} <Icon name="arrow-up-right" /></a><a href="#covers">Смотреть кавер <Icon name="arrow-up-right" /></a></nav>
        <div className="footer-bottom"><p>Независимый музыкальный проект</p><span aria-hidden="true">■ STOP</span></div>
      </div>
    </footer>
  );
}
