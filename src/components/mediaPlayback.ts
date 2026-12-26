type Player = 'demo' | 'cover';
const eventName = 'kpp:media-play';

export function claimPlayback(player: Player) {
  window.dispatchEvent(new CustomEvent<Player>(eventName, { detail: player }));
}

export function listenToPlayback(player: Player, pause: () => void) {
  const onPlay = (event: Event) => {
    if ((event as CustomEvent<Player>).detail !== player) pause();
  };
  window.addEventListener(eventName, onPlay);
  return () => window.removeEventListener(eventName, onPlay);
}

export type PlayerHandle = { start: () => void };

export function playbackError(reason: unknown, fallback: string) {
  if (reason instanceof DOMException) {
    if (reason.name === 'AbortError') return '';
    if (reason.name === 'NotAllowedError') return 'Браузер остановил запуск. Нажмите ▶ в плеере.';
  }
  return fallback;
}
