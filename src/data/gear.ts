import type { Photograph } from './gallery';

export const gearPhotos: Photograph[] = [
  { src: 'images/guitar/view-632.jpg', alt: 'Кремовая электрогитара целиком, вид спереди', caption: 'Общий вид' },
  { src: 'images/guitar/view-633.jpg', alt: 'Голова грифа с чёрными колками и демпфером', caption: 'Гриф и колки' },
  { src: 'images/guitar/view-634.jpg', alt: 'Задняя сторона кремового корпуса и грифа', caption: 'Обратная сторона' },
];

// Путь к готовой GLB можно указать здесь после добавления модели в public/models.
export const guitarModelPath: string | null = null;

export const gearDetails = [
  { id: 'head', title: 'Голова грифа', description: 'Шесть чёрных колков, демпфер и декоративный брелок.', position: [.36, 3.77, .40] as [number, number, number] },
  { id: 'neck', title: 'Гриф', description: 'Светлый гриф, металлические лады и шесть струн.', position: [.35, .95, .43] as [number, number, number] },
  { id: 'pickups', title: 'Звукосниматели', description: 'Два чёрных хамбакера на белом пикгарде.', position: [.60, -1.83, .49] as [number, number, number] },
  { id: 'bridge', title: 'Бридж и фурнитура', description: 'Чёрный фиксированный бридж, ручка громкости, переключатель и выходной разъём.', position: [.61, -2.92, .47] as [number, number, number] },
];
