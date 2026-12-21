export interface Photograph {
  src: string;
  preview?: string;
  previewSmall?: string;
  previewWidth?: number;
  alt: string;
  caption: string;
  layout?: 'wide' | 'tall';
  slot?: string;
  visible?: boolean;
}

const gallery = (id: number, alt: string, caption: string, layout?: Photograph['layout']): Photograph => ({
  src: `images/gallery/frame-${id}.jpg`, alt, caption, layout,
});

export const photographs: Photograph[] = [
  { src: 'images/portraits/portrait-bw.jpg', alt: 'Новый чёрно-белый портрет Владислава в контровом свете', caption: 'Чёрно-белый кадр', slot: 'portrait', visible: false },
  { ...gallery(625, 'Чёрно-белый портрет с опущенной головой', 'Тишина', 'tall'), slot: 'mono', preview: 'images/xerox/mono.jpg', previewSmall: 'images/xerox/mono-small.jpg', previewWidth: 901 },
  { ...gallery(627, 'Портрет Владислава в оранжевом свете', 'Портрет', 'tall'), slot: 'orange', preview: 'images/xerox/orange.jpg', visible: false },
  { ...gallery(624, 'Портрет в зеркале с телефоном', 'Отражение', 'tall'), slot: 'mirror', preview: 'images/xerox/mirror.jpg', previewSmall: 'images/xerox/mirror-small.jpg', previewWidth: 904 },
  { ...gallery(623, 'Владислав с цифровым фотоаппаратом', 'Автопортрет'), slot: 'camera', visible: false },
  { ...gallery(628, 'Украшения и одежда в размытом оранжевом свете', 'Детали', 'wide'), slot: 'details', preview: 'images/xerox/details.jpg', previewSmall: 'images/xerox/details-small.jpg', previewWidth: 900 },
  { ...gallery(629, 'Размытый портрет в жёлтом свете', 'Движение'), slot: 'motion', preview: 'images/xerox/motion.jpg', previewSmall: 'images/xerox/motion-small.jpg', previewWidth: 900 },
  { ...gallery(630, 'Владислав в жёлтых очках', 'Дневной свет', 'tall'), visible: false },
  { ...gallery(631, 'Владислав поправляет волосы в жёлтых очках', 'Портрет'), visible: false },
  { ...gallery(626, 'Цветной портрет с опущенной головой', 'Цвет'), visible: false },
  { src: 'images/portraits/hero.jpg', alt: 'Чёрно-белый портрет Владислава', caption: 'Чёрно-белый кадр', layout: 'wide', visible: false },
];

export const visiblePhotographs = photographs.filter((photo) => photo.visible !== false);
