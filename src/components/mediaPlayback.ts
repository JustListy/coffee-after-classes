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
