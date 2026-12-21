import type { SVGProps } from 'react';

type Name = 'arrow-down' | 'arrow-right' | 'arrow-up-right' | 'left' | 'right' | 'close' | 'expand' | 'menu' | 'disc' | 'film';

const paths: Record<Name, React.ReactNode> = {
  'arrow-down': <><path d="M12 4v15M5 12l7 7 7-7" /></>,
  'arrow-right': <><path d="M4 12h15m-7-7 7 7-7 7" /></>,
  'arrow-up-right': <><path d="M5 19 19 5M5 5h14v14" /></>,
  left: <path d="m15 5-7 7 7 7" />,
  right: <path d="m9 5 7 7-7 7" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  expand: <path d="M8 4H4v4m12-4h4v4m0 8v4h-4M4 16v4h4" />,
  menu: <path d="M4 8h16M4 16h16" />,
  disc: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2" /><path d="M12 6a6 6 0 0 1 6 6M12 18a6 6 0 0 1-6-6" /></>,
  film: <><rect x="3" y="5" width="18" height="14" /><path d="M7 5v14m10-14v14M3 10h4m10 0h4M3 14h4m10 0h4" /></>,
};
export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: Name }) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}
