export interface Cover {
  title: string;
  originalArtist: string;
  description?: string;
  poster?: string;
  source: { type: 'local'; src: string } | { type: 'youtube'; videoId: string };
}
export const covers: Cover[] = [
  { title: 'мы с тобой так похожи', originalArtist: 'нэнси холод', poster: 'video/my-s-toboy-tak-pohozhi.jpg', source: { type: 'local', src: 'video/my-s-toboy-tak-pohozhi.mp4' } },
];
