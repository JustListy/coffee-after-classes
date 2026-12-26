export type LetteringName = 'title' | 'about' | 'demos' | 'gear' | 'covers' | 'gallery' | 'footer';

const dimensions: Record<LetteringName, [number, number]> = {
  title: [650, 385], about: [600, 350], demos: [600, 182],
  gear: [600, 242], covers: [600, 155], gallery: [765, 137], footer: [1180, 144],
};

// Отступы оставляют место под наклон и выносные штрихи кисти.
type Line = [length: number, offset: number, words: number, red?: boolean];
const layout: Record<LetteringName, Line[]> = {
  title: [[388, 31, 1], [482, 43, 1], [298, 36, 1, true]],
  about: [[398, 22, 2], [340, 38, 1], [495, 30, 1, true]],
  demos: [[520, 26, 1]],
  gear: [[543, 16, 1], [345, 50, 1]],
  covers: [[548, 31, 1]],
  gallery: [[705, 24, 2]],
  footer: [[1126, 28, 3]],
};

export function Lettering({ name, text }: { name: LetteringName; text: string }) {
  const [width, height] = dimensions[name];
  const rows = layout[name];
  const lineHeight = height / rows.length;
  const words = text.toUpperCase().split(/\s+/);
  const lines = rows.map(([length, offset, count, red], index) => (
    <text key={index} x={offset} y={lineHeight * (index + .835)}
      textLength={length} lengthAdjust="spacingAndGlyphs"
      className={red ? 'print-red' : undefined}>
      {words.splice(0, index === rows.length - 1 ? words.length : count).join(' ')}
    </text>
  ));
  return <>
    <span className="sr-only">{text}</span>
    {['lettering', 'lettering-echo'].map(className => (
      <svg key={className} className={className} viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true" focusable="false" fontSize={lineHeight * 1.02}>
        {name === 'title' && <path fill="#be202c" d="M153 254 282 240 268 243 453 229 527 227 512 230 550 229 465 235 484 235 330 246 365 241 243 251 262 248Z M299 250 454 236 422 241Z" />}
        {lines}
      </svg>
    ))}
  </>;
}
