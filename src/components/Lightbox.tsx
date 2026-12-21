import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { asset } from '../data/assets';
import type { Photograph } from '../data/gallery';

export function Lightbox({ photos, initialIndex, onClose }: { photos: Photograph[]; initialIndex: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(initialIndex);
  const touchStart = useRef<number | null>(null);
  const move = (step: number) => setIndex((current) => (current + step + photos.length) % photos.length);
  const photo = photos[index];

  useEffect(() => {
    const element = dialog.current;
    const focused = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      element?.close();
      document.body.style.overflow = originalOverflow;
      focused?.focus();
    };
  }, []);

  return (
    <dialog ref={dialog} className="lightbox" aria-label="Просмотр фотографий"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}>
      <div className="lightbox-top">
        <span aria-live="polite">{String(index + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}</span>
        <button aria-label="Закрыть фотографию" className="icon-button" onClick={onClose}><Icon name="close" /></button>
      </div>
      <div className="lightbox-stage">
        <button aria-label="Предыдущая фотография" className="icon-button" onClick={() => move(-1)}><Icon name="left" /></button>
        <figure onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; }}
          onTouchEnd={(event) => {
            if (touchStart.current !== null) {
              const delta = event.changedTouches[0].clientX - touchStart.current;
              if (Math.abs(delta) > 55) move(delta > 0 ? -1 : 1);
              touchStart.current = null;
            }
          }} onTouchCancel={() => { touchStart.current = null; }}>
          <img src={asset(photo.src)} alt={photo.alt} />
          <figcaption>{photo.caption}</figcaption>
        </figure>
        <button aria-label="Следующая фотография" className="icon-button" onClick={() => move(1)}><Icon name="right" /></button>
      </div>
    </dialog>
  );
}
