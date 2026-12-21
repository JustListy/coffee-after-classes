import { useEffect, useState } from 'react';

const preferenceKey = 'kpp:vhs';

export function useVhs() {
  const [enabled, setEnabled] = useState(() => {
    try { return localStorage.getItem(preferenceKey) !== 'off'; }
    catch { return true; }
  });

  useEffect(() => {
    try { localStorage.setItem(preferenceKey, enabled ? 'on' : 'off'); }
    catch { /* Storage can be unavailable in private mode. */ }
  }, [enabled]);

  return { enabled, toggle: () => setEnabled((value) => !value) };
}
