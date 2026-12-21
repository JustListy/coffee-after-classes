import type { Photograph } from '../data/gallery';
import { asset } from '../data/assets';

// Фотография реального инструмента остаётся резервом при отсутствии WebGL.
export function GuitarPresentation({ photos, backdrop }: { photos: Photograph[]; backdrop: boolean }) {
  if (!backdrop) return null;
  return <div className="gear-photo-backdrop"><img src={asset(photos[0].src)} alt={photos[0].alt} loading="lazy" decoding="async" /></div>;
}
