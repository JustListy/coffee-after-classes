export interface Track {
  title: string;
  src: string;
  cover?: string;
  duration?: number;
  download?: string;
}
export const tracks: Track[] = [
  { title: 'grangegaze', src: 'audio/grangegaze.m4a', duration: 97.543333 },
];

export const listenLabel = tracks.length === 1 ? `Слушать ${tracks[0].title}` : 'Слушать демки';
