import { type Ref, useImperativeHandle, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Track } from '../data/tracks';
import { asset } from '../data/assets';
import { BrandMark } from './BrandMark';
import { claimPlayback, listenToPlayback, playbackError, type PlayerHandle } from './mediaPlayback';

const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds)) return '--:--';
  return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;
};

export function TapeDeck({ ref, tracks }: { ref: Ref<PlayerHandle>; tracks: Track[] }) {
  const deck = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLAudioElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const reading = useRef<HTMLSpanElement>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(tracks[0]?.duration ?? 0);
  const [error, setError] = useState('');
  const [buffering, setBuffering] = useState(false);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [started, setStarted] = useState(false);
  const [miniDismissed, setMiniDismissed] = useState(false);
  const track = tracks[index];

  useEffect(() => listenToPlayback('demo', () => {
    player.current?.pause();
    setMiniDismissed(true);
  }), []);

  useEffect(() => {
    const node = deck.current;
    if (!node) return;
    let intersecting = false;
    let controlsIntersecting = false;
    const update = () => {
      setVisible(intersecting && !document.hidden);
      setControlsVisible(controlsIntersecting && !document.hidden);
    };
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      update();
    }) : null;
    if (observer) observer.observe(node);
    else { intersecting = controlsIntersecting = true; requestAnimationFrame(update); }
    const controlsObserver = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
      controlsIntersecting = entry.isIntersecting && entry.intersectionRatio >= .6;
      update();
    }, { threshold: .6, rootMargin: '-64px 0px 0px 0px' }) : null;
    if (controls.current) controlsObserver?.observe(controls.current);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer?.disconnect();
      controlsObserver?.disconnect();
      document.removeEventListener('visibilitychange', update);
      void audioContext.current?.close().catch(() => {});
    };
  }, []);

  useEffect(() => {
    const signal = analyser.current;
    const target = meter.current;
    const display = reading.current;
    if (!playing || !visible || !signal || !target) {
      target?.style.setProperty('--signal', '0');
      if (display) display.textContent = '— dB';
      return;
    }
    const samples = new Float32Array(signal.fftSize);
    let frame = 0;
    let lastReading = 0;
    let lastUpdate = 0;
    const update = (timestamp: number) => {
      frame = requestAnimationFrame(update);
      if (timestamp - lastUpdate < 42) return;
      lastUpdate = timestamp;
      signal.getFloatTimeDomainData(samples);
      let sum = 0;
      for (const sample of samples) sum += sample * sample;
      const rms = Math.sqrt(sum / samples.length);
      const decibels = 20 * Math.log10(Math.max(rms, .0001));
      target.style.setProperty('--signal', `${Math.min(1, Math.max(0, (decibels + 42) / 42))}`);
      if (display && timestamp - lastReading > 150) {
        display.textContent = `${Math.round(decibels)} dB`;
        lastReading = timestamp;
      }
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [playing, visible]);

  const toggle = async (startOnly = false) => {
    const audio = player.current;
    if (!audio || !track) return;
    if (audio.error) audio.load();
    else if (!audio.paused) {
      if (!startOnly) audio.pause();
      return;
    }
    setError('');
    if (!audioContext.current && typeof AudioContext !== 'undefined') {
      try {
        const context = new AudioContext();
        const input = context.createMediaElementSource(audio);
        const signal = context.createAnalyser();
        signal.fftSize = 512;
        input.connect(signal);
        signal.connect(context.destination);
        audioContext.current = context;
        analyser.current = signal;
      } catch {
        // Native playback remains available if the audio analyser is unsupported.
      }
    }
    void audioContext.current?.resume().catch(() => {});
    try { await audio.play(); }
    catch (reason) {
      setBuffering(false);
      setError(playbackError(reason, 'Не удалось загрузить запись. Нажмите PLAY ещё раз.'));
    }
  };

  useImperativeHandle(ref, () => ({
    start() {
      void toggle(true);
      playButton.current?.focus({ preventScroll: true });
      controls.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
    },
  }));

  const changeTrack = (step: number) => {
    if (tracks.length < 2) return;
    player.current?.pause();
    setIndex((current) => (current + step + tracks.length) % tracks.length);
    setPlaying(false);
    setTime(0);
    setDuration(tracks[(index + step + tracks.length) % tracks.length]?.duration ?? 0);
    setStarted(false);
    setError('');
  };

  const seek = (next: number) => {
    if (!player.current || !duration) return;
    player.current.currentTime = Math.max(0, Math.min(duration, next));
    setTime(player.current.currentTime);
  };
  const changeVolume = (next: number) => {
    if (!player.current) return;
    player.current.volume = next;
    player.current.muted = next === 0;
    setVolume(next);
    setMuted(next === 0);
  };
  const toggleMute = () => {
    if (!player.current) return;
    player.current.muted = !player.current.muted;
    setMuted(player.current.muted);
  };
  const mini = track && started && !controlsVisible && !miniDismissed;

  return (
    <div className="tape-deck" ref={deck} data-playing={playing} data-visible={visible}>
      {track && <audio ref={player} src={asset(track.src)} preload="none" controlsList="nodownload"
        onPlay={(event) => { if (event.currentTarget.paused) return; claimPlayback('demo'); setPlaying(true); setStarted(true); setMiniDismissed(false); }}
        onPlaying={() => { setPlaying(true); setBuffering(false); }} onPause={() => { setPlaying(false); setBuffering(false); }}
        onWaiting={() => setBuffering(true)} onEnded={() => { setPlaying(false); setBuffering(false); setStarted(false); }}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onDurationChange={(event) => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : (track.duration ?? 0))}
        onVolumeChange={(event) => { setVolume(event.currentTarget.volume); setMuted(event.currentTarget.muted); }}
        onError={() => { setPlaying(false); setBuffering(false); setError('Запись недоступна. Нажмите PLAY ещё раз.'); }} />}
      <div className="deck-header"><div className="deck-name"><BrandMark /><span>CASSETTE / DEMO DECK</span></div><span className="deck-power"><i />{buffering ? 'BUFFER' : playing ? 'PLAY' : track ? 'STOP' : 'NO AUDIO'}</span></div>
      <div className="deck-face">
        <div className="tape-bay">
          <div className="tape-bay-top"><span>COMPACT CASSETTE</span><span>TYPE I</span></div>
          <div className="tape-window">
            <div className="cassette-shell" aria-hidden="true">
              <div className="cassette-paper"><span>A</span><span>{track?.title ?? 'DEMO // КПП'}</span></div>
              <div className="cassette-reel-window"><span className="tape-reel"><i /></span><span className="tape-spool" /><span className="tape-reel"><i /></span></div>
              <div className="cassette-foot" />
            </div>
            <div className="window-glare" aria-hidden="true" />
          </div>
          <div className="tape-bay-bottom"><span>⏵</span><span>ANALOG / TAPE TRANSPORT</span></div>
        </div>

        <div className="deck-right">
          <div className="deck-meter-panel">
            {error && <span className="deck-error" role="alert">{error}</span>}
            <div className="meter-top"><span>PEAK LEVEL</span><span ref={reading}>— dB</span></div>
            <div className="signal-meter" ref={meter} aria-label="Уровень звукового сигнала"><div className="signal-active" /></div>
            <div className="meter-scale"><span>−40</span><span>−20</span><span>−10</span><span>0 dB</span></div>
          </div>
          <div className="deck-display">
            <span className="deck-display-label">{track ? `TRACK ${String(index + 1).padStart(2, '0')} / ${String(tracks.length).padStart(2, '0')}` : 'НЕТ ЗАПИСЕЙ'}</span>
            <h3>{track ? track.title : 'СКОРО ЗДЕСЬ БУДЕТ ШУМ'}</h3>
            <div className="deck-time"><span>{track ? formatTime(time) : '--:--'}</span><span>{track && duration ? formatTime(duration) : '--:--'}</span></div>
          </div>
          <input className="deck-progress" aria-label="Позиция воспроизведения" type="range" min={0} max={duration || 1} value={Math.min(time, duration)} step=".1" disabled={!track || !duration}
            onChange={(event) => seek(Number(event.target.value))} />
          <div ref={controls} className="deck-controls" role="group" aria-label="Управление демозаписями">
            <button type="button" aria-label="Предыдущая запись" disabled={tracks.length < 2} onClick={() => changeTrack(-1)}><span aria-hidden="true">◀◀</span><span>REW</span></button>
            <button ref={playButton} type="button" data-cursor="PLAY" aria-label={playing ? 'Пауза' : 'Воспроизвести демозапись'} disabled={!track} onClick={() => void toggle()}><span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span><span>{playing ? 'PAUSE' : 'PLAY'}</span></button>
            <button type="button" aria-label="Следующая запись" disabled={tracks.length < 2} onClick={() => changeTrack(1)}><span aria-hidden="true">▶▶</span><span>FF</span></button>
          </div>
          {track && <div className="deck-volume"><button type="button" className="volume-button" aria-pressed={muted} aria-label={muted ? 'Включить звук' : 'Выключить звук'} onClick={toggleMute}>{muted ? 'MUTE' : 'VOL'}</button><input type="range" min="0" max="1" step=".01" value={muted ? 0 : volume} aria-label="Громкость демозаписи" onChange={(event) => changeVolume(Number(event.target.value))} /><span>{Math.round((muted ? 0 : volume) * 100)}%</span></div>}
        </div>
      </div>
      <div className="deck-footer"><span>{track ? 'DEMO / AUDIO' : 'Демозаписи пока не опубликованы.'}</span>{track?.download ? <a href={asset(track.download)} download>Скачать WAV ↗</a> : <span>КПП</span>}</div>
      {mini && createPortal(<aside className="mini-deck" aria-label="Мини-плеер демозаписей"><button type="button" className="mini-play" aria-label={playing ? 'Пауза мини-плеера' : 'Воспроизвести из мини-плеера'} onClick={() => void toggle()}>{playing ? 'Ⅱ' : '▶'}</button><div className="mini-track"><a href="#demos">{track.title}</a><span>{formatTime(time)} / {formatTime(duration)}</span><input type="range" min="0" max={duration || 1} step=".1" value={Math.min(time, duration)} aria-label="Позиция мини-плеера" onChange={(event) => seek(Number(event.target.value))} /></div><button className="mini-close" aria-label="Закрыть мини-плеер" onClick={() => { player.current?.pause(); setMiniDismissed(true); }}>×</button></aside>, document.body)}
    </div>
  );
}
