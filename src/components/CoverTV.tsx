import { type Ref, useImperativeHandle, useEffect, useRef, useState } from 'react';
import type { Cover } from '../data/covers';
import { asset } from '../data/assets';
import { Icon } from './Icon';
import { claimPlayback, listenToPlayback, playbackError, type PlayerHandle } from './mediaPlayback';

export function CoverTV({ ref, covers }: { ref: Ref<PlayerHandle>; covers: Cover[] }) {
  const [index, setIndex] = useState(0);
  const [embedded, setEmbedded] = useState(false);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');
  const screen = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const cover = covers[index];

  useEffect(() => listenToPlayback('cover', () => {
    video.current?.pause();
    setEmbedded(false);
  }), []);

  const change = (step: number) => {
    video.current?.pause();
    setEmbedded(false);
    setStarted(false);
    setPlaying(false);
    setError('');
    setIndex((current) => (current + step + covers.length) % covers.length);
  };

  const playLocal = () => {
    const player = video.current;
    if (!player) return;
    if (player.error) player.load();
    else if (!player.paused) return;
    setError('');
    void player.play().catch((reason: unknown) => {
      setError(playbackError(reason, 'Не удалось загрузить видео.'));
    });
  };

  useImperativeHandle(ref, () => ({
    start() {
      playLocal();
      screen.current?.focus({ preventScroll: true });
      screen.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
    },
  }));

  const fullscreen = () => {
    const player = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    const target = player ?? screen.current;
    const nativeFullscreen = () => {
      try { player?.webkitEnterFullscreen?.(); } catch { /* Native controls remain available. */ }
    };
    if (player) {
      player.controls = true;
      setStarted(true);
    }
    if (target?.requestFullscreen && document.fullscreenEnabled) {
      void target.requestFullscreen().catch(nativeFullscreen);
    } else {
      nativeFullscreen();
    }
  };

  return (
    <div className="crt-tv" data-playing={playing}>
      <div className="tv-header"><span>VIDEO MONITOR / КПП</span><span>{playing ? '▶ PLAY' : 'VHS / STOP'}</span></div>
      <div className="tv-housing">
        <div className="tv-bezel">
          <div ref={screen} tabIndex={-1} className={`tv-screen ${cover ? 'has-video' : 'no-signal'}`}>
            {cover?.source.type === 'local' ? (
              <>
                <video key={cover.source.src} ref={video} src={asset(cover.source.src)} poster={cover.poster ? asset(cover.poster) : undefined}
                  controls={started} controlsList="nodownload" playsInline preload="none" aria-label={cover.title}
                  onContextMenu={(event) => event.preventDefault()}
                  onPlay={(event) => { if (event.currentTarget.paused) return; claimPlayback('cover'); setStarted(true); setPlaying(true); setError(''); }}
                  onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
                  onError={() => { setPlaying(false); setError('Не удалось загрузить видео.'); }} />
                {(!started || error) && <button type="button" className="tv-watch tv-local-watch" data-cursor="WATCH" onClick={playLocal}><span>{error ? '▶ Повторить' : '▶ Смотреть кавер'}</span></button>}
                {error && <span className="tv-error" role="alert">{error}</span>}
              </>
            ) : cover?.source.type === 'youtube' && embedded ? (
              <iframe title={cover.title} src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(cover.source.videoId)}?autoplay=1`}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
            ) : cover ? (
              <button type="button" className="tv-watch" data-cursor="WATCH" onClick={() => { claimPlayback('cover'); setEmbedded(true); }}>
                {cover.poster && <img src={asset(cover.poster)} loading="lazy" alt="" />}
                <span>▶ Смотреть кавер</span>
              </button>
            ) : (
              <>
                <div className="tv-osd"><span>VIDEO ARCHIVE</span><span>STOP ■</span></div>
                <div className="tv-signal-bars" aria-hidden="true" />
                <div className="tv-message"><span className="tv-no-signal">NO SIGNAL</span><span>НЕТ ВИДЕОЗАПИСЕЙ</span></div>
                <div className="tv-osd tv-osd-bottom"><span>VHS / SP</span><span>--:--:--</span></div>
              </>
            )}
          </div>
        </div>
        <div className="tv-console">
          <div className="tv-speaker" aria-hidden="true" />
          <div className="tv-channel">
            <span>VIDEO</span><div className="tv-knob" aria-hidden="true"><span /></div>
          </div>
          <div className="tv-buttons">
            <button type="button" aria-label="Предыдущий кавер" disabled={covers.length < 2} onClick={() => change(-1)}><Icon name="left" /></button>
            <button type="button" aria-label="Следующий кавер" disabled={covers.length < 2} onClick={() => change(1)}><Icon name="right" /></button>
            <button type="button" data-cursor="WATCH" aria-label="Полноэкранное видео" disabled={!cover} onClick={fullscreen}><Icon name="expand" /></button>
          </div>
          <div className="tv-power"><span className="tv-led" />POWER</div>
        </div>
      </div>
      {cover && <div className="tv-program"><span>КАВЕР / {cover.originalArtist}</span><h3>{cover.title}</h3></div>}
      <div className="tv-base"><span>{cover ? 'VIDEO / COVER' : 'VIDEO INPUT / OFF'}</span><span>КПП</span></div>
    </div>
  );
}
