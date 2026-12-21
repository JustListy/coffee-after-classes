import { asset } from '../data/assets';

export function BrandMark() {
  return <img className="brand-mark" src={asset('lettering/mark.svg')} alt="" width="180" height="112" aria-hidden="true" />;
}
