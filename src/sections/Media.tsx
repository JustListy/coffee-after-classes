import type { Ref } from 'react';
import type { PlayerHandle } from '../components/mediaPlayback';
import { SectionHeading } from '../components/SectionHeading';
import { TapeDeck } from '../components/TapeDeck';
import { CoverTV } from '../components/CoverTV';
import { tracks } from '../data/tracks';
import { covers } from '../data/covers';
import '../styles/media.css';

export function Demos({ playerRef }: { playerRef: Ref<PlayerHandle> }) {
  return (
    <section id="demos" className="section demos container" data-reveal>
      <SectionHeading label="Музыка" title="Демки" lettering="demos" description="Черновики, идеи и незаконченный шум" />
      <span className="demo-stamp" aria-hidden="true">UNFINISHED / UNFILTERED</span>
      <TapeDeck ref={playerRef} tracks={tracks} />
    </section>
  );
}

export function Covers({ playerRef }: { playerRef: Ref<PlayerHandle> }) {
  return (
    <section id="covers" className="section covers container" data-reveal>
      <div className="cover-copy">
        <SectionHeading label="Видео" title="Каверы" lettering="covers" description="Чужие песни через мой звук" />
        {covers.length === 0 && <p className="cover-status">Каверы появятся здесь, когда будут готовы к публикации.</p>}
      </div>
      <CoverTV ref={playerRef} covers={covers} />
    </section>
  );
}
