export type LetteringName = 'title' | 'about' | 'demos' | 'gear' | 'covers' | 'gallery' | 'footer';

const dimensions: Record<LetteringName, [number, number]> = {
  title: [650, 385], about: [600, 350], demos: [600, 182],
  gear: [600, 242], covers: [600, 155], gallery: [765, 137], footer: [1180, 144],
};

// Длина строки, отступ слева и число слов в строке. Высота прописных Oswald ≈ 81% em.
type Line = [length: number, offset: number, words: number, red?: boolean];
const layout: Record<LetteringName, Line[]> = {
  title: [[370, 17, 1], [460, 17, 1], [292, 17, 1, true]],
  about: [[398, 6, 2], [343, 6, 1], [500, 6, 1, true]],
  demos: [[536, 6, 1]],
  gear: [[565, 6, 1], [342, 6, 1]],
  covers: [[555, 6, 1]],
  gallery: [[738, 6, 2]],
  footer: [[1166, 7, 3]],
};

export function Lettering({ name, text }: { name: LetteringName; text: string }) {
  const [width, height] = dimensions[name];
  const rows = layout[name];
  const lineHeight = height / rows.length;
  const words = text.toUpperCase().split(/\s+/);
  const lines = rows.map(([length, offset, count, red], index) => (
    <text key={index} x={offset} y={lineHeight * (index + .93)}
      textLength={length} lengthAdjust="spacingAndGlyphs"
      className={red ? 'print-red' : undefined}>
      {words.splice(0, index === rows.length - 1 ? words.length : count).join(' ')}
    </text>
  ));
  return <>
    <span className="sr-only">{text}</span>
    {['lettering', 'lettering-echo'].map(className => (
      <svg key={className} className={className} viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true" focusable="false" fontSize={lineHeight * 1.03}>
        {lines}
      </svg>
    ))}
  </>;
}
