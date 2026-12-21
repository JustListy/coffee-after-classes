import { asset } from '../data/assets';

export type LetteringName = 'title' | 'about' | 'demos' | 'gear' | 'covers' | 'gallery' | 'footer';

const dimensions: Record<LetteringName, [number, number]> = {
  title: [650, 385], about: [600, 350], demos: [600, 182],
  gear: [600, 242], covers: [600, 155], gallery: [765, 137], footer: [1180, 144],
};

export function Lettering({ name, text }: { name: LetteringName; text: string }) {
  const src = asset(`lettering/ink-${name}.svg`);
  const [width, height] = dimensions[name];
  const loading = name === 'title' ? 'eager' : 'lazy';
  return <><span className="sr-only">{text}</span><img className="lettering" src={src} width={width} height={height} loading={loading} decoding="async" alt="" aria-hidden="true" draggable={false} /><img className="lettering-echo" src={src} width={width} height={height} loading={loading} decoding="async" alt="" aria-hidden="true" draggable={false} /></>;
}
